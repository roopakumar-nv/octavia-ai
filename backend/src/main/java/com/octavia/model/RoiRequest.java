package com.octavia.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record RoiRequest(
        @Min(0) long customers,
        @Min(0) long monthlyTickets,
        @Min(0) double agentCostPerTicket,
        @Min(0) @Max(100) double automationRate,
        @Min(0) @Max(100) double conversionLift,
        @Min(0) double avgOrderValue) {
}
