package com.example.person.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.sql.Date;
import java.util.ArrayList;
import java.util.List;

@Service
public class PersonDataLoader {

    private static final Logger log = LoggerFactory.getLogger(PersonDataLoader.class);
    private static final int BATCH_SIZE = 500;

    private final JdbcTemplate jdbc;

    public PersonDataLoader(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public int loadFromCsv() {
        var resource = new ClassPathResource("data/person_32768.csv");
        if (!resource.exists()) {
            log.warn("CSV file not found at classpath:data/person_32768.csv — skipping data load");
            return 0;
        }

        log.info("Loading person data from CSV...");

        String sql = """
                INSERT INTO person (first_name, middle_name, last_name, email, country, date_of_birth, phone, bio)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """;

        int totalRows = 0;
        List<Object[]> batch = new ArrayList<>(BATCH_SIZE);

        try (var reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {

            String header = reader.readLine();
            if (header == null) return 0;

            String line;
            while ((line = reader.readLine()) != null) {
                String[] fields = parseCsvLine(line);
                if (fields.length < 8) continue;

                Object[] params = new Object[]{
                        fields[0],                              // first_name
                        emptyToNull(fields[1]),                 // middle_name
                        fields[2],                              // last_name
                        fields[3],                              // email
                        emptyToNull(fields[4]),                 // country
                        parseDate(fields[5]),                   // date_of_birth
                        emptyToNull(fields[6]),                 // phone
                        emptyToNull(fields[7])                  // bio
                };
                batch.add(params);

                if (batch.size() >= BATCH_SIZE) {
                    jdbc.batchUpdate(sql, batch);
                    totalRows += batch.size();
                    batch.clear();
                }
            }

            if (!batch.isEmpty()) {
                jdbc.batchUpdate(sql, batch);
                totalRows += batch.size();
            }
        } catch (java.io.IOException e) {
            throw new UncheckedIOException("Failed to read person CSV", e);
        }

        log.info("Loaded {} person rows from CSV", totalRows);
        return totalRows;
    }

    private String[] parseCsvLine(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (inQuotes) {
                if (c == '"') {
                    if (i + 1 < line.length() && line.charAt(i + 1) == '"') {
                        current.append('"');
                        i++;
                    } else {
                        inQuotes = false;
                    }
                } else {
                    current.append(c);
                }
            } else {
                if (c == '"') {
                    inQuotes = true;
                } else if (c == ',') {
                    fields.add(current.toString());
                    current.setLength(0);
                } else {
                    current.append(c);
                }
            }
        }
        fields.add(current.toString());
        return fields.toArray(new String[0]);
    }

    private String emptyToNull(String value) {
        return (value == null || value.isEmpty()) ? null : value;
    }

    private Date parseDate(String value) {
        if (value == null || value.isEmpty()) return null;
        return Date.valueOf(value);
    }
}
