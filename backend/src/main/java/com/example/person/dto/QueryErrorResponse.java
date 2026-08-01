package com.example.person.dto;

public record QueryErrorResponse(
        String error,
        String sqlState,
        Integer position,
        String hint,
        String detail
) {
}
