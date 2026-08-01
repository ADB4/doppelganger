package com.example.person.dto;

public record PersonSearchResult(
        PersonDto person,
        Float similarity
) {}
