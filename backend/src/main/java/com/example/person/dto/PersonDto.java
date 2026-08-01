package com.example.person.dto;

import java.time.Instant;
import java.time.LocalDate;

public record PersonDto(
        Long id,
        String firstName,
        String middleName,
        String lastName,
        String email,
        String country,
        LocalDate dateOfBirth,
        String phone,
        String bio,
        Instant createdAt,
        Instant updatedAt
) {}
