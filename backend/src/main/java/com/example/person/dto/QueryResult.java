package com.example.person.dto;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, include = JsonTypeInfo.As.PROPERTY, property = "kind")
@JsonSubTypes({
        @JsonSubTypes.Type(value = QueryResult.Rows.class, name = "rows"),
        @JsonSubTypes.Type(value = QueryResult.Update.class, name = "update")
})
public sealed interface QueryResult {

    record Rows(
            List<String> columns,
            List<String> columnTypes,
            List<List<Object>> rows,
            int rowCount,
            boolean truncated,
            long executionTimeMs
    ) implements QueryResult {
    }

    record Update(
            int affectedRows,
            long executionTimeMs
    ) implements QueryResult {
    }
}
