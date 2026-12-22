package com.octavia.model;

public record RoiResponse(
        double monthlySupportSavings,
        double monthlyRevenueLift,
        double monthlyBenefit,
        double annualBenefit) {
}
