package com.example.person.controller;

import com.example.person.dto.QueryErrorResponse;
import com.example.person.dto.QueryRequest;
import com.example.person.dto.QueryResult;
import com.example.person.dto.ResetResult;
import com.example.person.exception.QueryRejectedException;
import com.example.person.service.QueryService;
import org.postgresql.util.PSQLException;
import org.postgresql.util.ServerErrorMessage;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.sql.SQLException;

@RestController
@RequestMapping("/api/query")
public class QueryController {

    private final QueryService queryService;

    public QueryController(QueryService queryService) {
        this.queryService = queryService;
    }

    @PostMapping
    public QueryResult run(@RequestBody QueryRequest request) {
        return queryService.execute(request.sql(), request.maxRows());
    }

    @PostMapping("/reset")
    public ResetResult reset() {
        return queryService.reset();
    }

    @ExceptionHandler(QueryRejectedException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public QueryErrorResponse handleRejected(QueryRejectedException ex) {
        return new QueryErrorResponse(ex.getMessage(), null, null, null, null);
    }

    // Handled here so PostgreSQL diagnostics survive instead of falling through
    // to GlobalExceptionHandler's generic shapes.
    @ExceptionHandler({DataAccessException.class, SQLException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public QueryErrorResponse handleSqlError(Exception ex) {
        PSQLException pg = unwrapPsql(ex);
        if (pg == null) {
            return new QueryErrorResponse(ex.getMessage(), null, null, null, null);
        }
        ServerErrorMessage sem = pg.getServerErrorMessage();
        String message = sem != null && sem.getMessage() != null ? sem.getMessage() : pg.getMessage();
        String sqlState = pg.getSQLState();
        if ("57014".equals(sqlState)) {
            message = "Query cancelled — exceeded the 15 second timeout";
        }
        Integer position = sem != null && sem.getPosition() > 0 ? sem.getPosition() : null;
        return new QueryErrorResponse(
                message,
                sqlState,
                position,
                sem != null ? sem.getHint() : null,
                sem != null ? sem.getDetail() : null
        );
    }

    private PSQLException unwrapPsql(Throwable ex) {
        for (Throwable t = ex; t != null; t = t.getCause()) {
            if (t instanceof PSQLException pg) {
                return pg;
            }
        }
        return null;
    }
}
