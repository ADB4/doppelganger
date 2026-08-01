package com.example.person.dto;

public record QueryRequest(String sql, Integer maxRows) {
}
