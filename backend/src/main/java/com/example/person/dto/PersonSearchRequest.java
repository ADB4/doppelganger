package com.example.person.dto;

import java.time.LocalDate;

public record PersonSearchRequest(
        String q,
        String firstName,
        String lastName,
        String email,
        String country,
        String bioQuery,
        String phone,
        LocalDate dobFrom,
        LocalDate dobTo,
        Float minSimilarity,
        Integer page,
        Integer size
) {
    public float effectiveMinSimilarity() {
        return minSimilarity != null ? minSimilarity : 0.3f;
    }

    public int effectivePage() {
        return page != null ? page : 0;
    }

    public int effectiveSize() {
        return size != null ? size : 25;
    }
}
