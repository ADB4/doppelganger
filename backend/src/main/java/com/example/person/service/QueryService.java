package com.example.person.service;

import com.example.person.dto.QueryResult;
import com.example.person.dto.ResetResult;
import com.example.person.exception.QueryRejectedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class QueryService {

    private static final Logger log = LoggerFactory.getLogger(QueryService.class);

    private static final int DEFAULT_MAX_ROWS = 500;
    private static final int MAX_ROWS_CAP = 2000;
    private static final int QUERY_TIMEOUT_SECONDS = 15;

    // Only what Reset Database cannot recover. Everything else — including DROP TABLE person — is allowed.
    private static final Map<Pattern, String> BLOCKLIST = Map.of(
            Pattern.compile("(?i)DROP\\s+DATABASE"), "DROP DATABASE",
            Pattern.compile("(?i)DROP\\s+SCHEMA"), "DROP SCHEMA",
            Pattern.compile("(?i)DROP\\s+EXTENSION"), "DROP EXTENSION",
            Pattern.compile("(?i)FLYWAY_SCHEMA_HISTORY"), "flyway_schema_history",
            Pattern.compile("(?i)PG_READ_FILE"), "pg_read_file",
            Pattern.compile("(?i)PG_WRITE_FILE"), "pg_write_file",
            Pattern.compile("(?i)\\bCOPY\\b[\\s\\S]*\\bPROGRAM\\b"), "COPY ... PROGRAM"
    );

    private final JdbcTemplate jdbc;
    private final PersonDataLoader personDataLoader;

    public QueryService(JdbcTemplate jdbc, PersonDataLoader personDataLoader) {
        this.jdbc = jdbc;
        this.personDataLoader = personDataLoader;
    }

    public QueryResult execute(String rawSql, Integer requestedMaxRows) {
        if (rawSql == null || rawSql.isBlank()) {
            throw new QueryRejectedException("SQL is required");
        }
        String sql = stripTrailingSemicolon(rawSql.trim());
        if (containsStatementSeparator(sql)) {
            throw new QueryRejectedException("One statement at a time — remove everything after the first ';'");
        }
        checkBlocklist(sql);

        int maxRows = requestedMaxRows == null
                ? DEFAULT_MAX_ROWS
                : Math.min(Math.max(requestedMaxRows, 1), MAX_ROWS_CAP);

        return jdbc.execute((ConnectionCallback<QueryResult>) con -> {
            try (Statement st = con.createStatement()) {
                st.setMaxRows(maxRows);
                st.setQueryTimeout(QUERY_TIMEOUT_SECONDS);
                long start = System.nanoTime();
                boolean hasResultSet = st.execute(sql);
                if (hasResultSet) {
                    try (ResultSet rs = st.getResultSet()) {
                        return readRows(rs, maxRows, start);
                    }
                }
                int affected = Math.max(st.getUpdateCount(), 0);
                return new QueryResult.Update(affected, elapsedMs(start));
            }
        });
    }

    public ResetResult reset() {
        long start = System.nanoTime();
        String v1 = readClasspathFile("db/migration/V1__create_schema.sql");
        String v2 = readClasspathFile("db/migration/V2__enable_extensions.sql");

        // Each file is executed as a single multi-statement string over the simple query
        // protocol — script splitting would shred the dollar-quoted function body in V2.
        jdbc.execute((ConnectionCallback<Void>) con -> {
            try (Statement st = con.createStatement()) {
                st.execute("DROP TABLE IF EXISTS person CASCADE");
                st.execute(v1);
                st.execute(v2);
            }
            return null;
        });

        int rowsLoaded = personDataLoader.loadFromCsv();
        long elapsed = elapsedMs(start);
        log.info("Database reset: {} rows loaded in {} ms", rowsLoaded, elapsed);
        return new ResetResult(rowsLoaded, elapsed);
    }

    private QueryResult.Rows readRows(ResultSet rs, int maxRows, long start) throws SQLException {
        ResultSetMetaData md = rs.getMetaData();
        int columnCount = md.getColumnCount();
        List<String> columns = new ArrayList<>(columnCount);
        List<String> columnTypes = new ArrayList<>(columnCount);
        for (int i = 1; i <= columnCount; i++) {
            columns.add(md.getColumnLabel(i));
            columnTypes.add(md.getColumnTypeName(i));
        }

        List<List<Object>> rows = new ArrayList<>();
        while (rs.next()) {
            List<Object> row = new ArrayList<>(columnCount);
            for (int i = 1; i <= columnCount; i++) {
                row.add(toJsonValue(rs.getObject(i)));
            }
            rows.add(row);
        }
        return new QueryResult.Rows(columns, columnTypes, rows, rows.size(),
                rows.size() == maxRows, elapsedMs(start));
    }

    private Object toJsonValue(Object value) {
        if (value == null
                || value instanceof Number
                || value instanceof Boolean
                || value instanceof String
                || value instanceof java.util.Date) {
            return value;
        }
        // PGobject (json, interval, ...), PgArray, UUID, etc. — a string is the honest rendering
        return String.valueOf(value);
    }

    private void checkBlocklist(String sql) {
        BLOCKLIST.forEach((pattern, name) -> {
            if (pattern.matcher(sql).find()) {
                throw new QueryRejectedException(
                        name + " is blocked because Reset Database cannot recover from it. "
                                + "Everything scoped to the person table is fair game.");
            }
        });
    }

    private String stripTrailingSemicolon(String sql) {
        return sql.endsWith(";") ? sql.substring(0, sql.length() - 1).trim() : sql;
    }

    /**
     * True if a ';' remains outside single-quoted strings, double-quoted identifiers,
     * dollar-quoted bodies, and comments — i.e. the input is a multi-statement batch.
     */
    private boolean containsStatementSeparator(String sql) {
        int i = 0;
        int n = sql.length();
        while (i < n) {
            char c = sql.charAt(i);
            if (c == '\'') {
                i++;
                while (i < n) {
                    if (sql.charAt(i) == '\'') {
                        if (i + 1 < n && sql.charAt(i + 1) == '\'') {
                            i += 2;
                            continue;
                        }
                        break;
                    }
                    i++;
                }
                i++;
            } else if (c == '"') {
                i++;
                while (i < n && sql.charAt(i) != '"') i++;
                i++;
            } else if (c == '-' && i + 1 < n && sql.charAt(i + 1) == '-') {
                while (i < n && sql.charAt(i) != '\n') i++;
            } else if (c == '/' && i + 1 < n && sql.charAt(i + 1) == '*') {
                int depth = 1;
                i += 2;
                while (i < n && depth > 0) {
                    if (sql.charAt(i) == '/' && i + 1 < n && sql.charAt(i + 1) == '*') {
                        depth++;
                        i += 2;
                    } else if (sql.charAt(i) == '*' && i + 1 < n && sql.charAt(i + 1) == '/') {
                        depth--;
                        i += 2;
                    } else {
                        i++;
                    }
                }
            } else if (c == '$') {
                String tag = dollarQuoteTag(sql, i);
                if (tag != null) {
                    int close = sql.indexOf(tag, i + tag.length());
                    i = close < 0 ? n : close + tag.length();
                } else {
                    i++;
                }
            } else if (c == ';') {
                return true;
            } else {
                i++;
            }
        }
        return false;
    }

    /** Returns the full "$tag$" delimiter starting at index i, or null if this '$' opens no dollar quote. */
    private String dollarQuoteTag(String sql, int i) {
        int j = i + 1;
        while (j < sql.length()) {
            char c = sql.charAt(j);
            if (c == '$') {
                return sql.substring(i, j + 1);
            }
            boolean validTagChar = Character.isLetterOrDigit(c) || c == '_';
            boolean startsWithDigit = j == i + 1 && Character.isDigit(c);
            if (!validTagChar || startsWithDigit) {
                return null;
            }
            j++;
        }
        return null;
    }

    private String readClasspathFile(String path) {
        try {
            return new ClassPathResource(path).getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to read classpath:" + path, e);
        }
    }

    private long elapsedMs(long startNanos) {
        return (System.nanoTime() - startNanos) / 1_000_000;
    }
}
