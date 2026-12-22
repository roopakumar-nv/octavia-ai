package com.octavia.model;

import java.time.Instant;

public record Lead(
        String id,
        String name,
        String email,
        String company,
        String teamSize,
        String message,
        Instant createdAt) {
}
