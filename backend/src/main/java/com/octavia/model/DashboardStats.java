package com.octavia.model;

import java.util.List;

/** Aggregated lead numbers for the dashboard view. */
public record DashboardStats(long totalLeads, long leadsToday, List<Lead> recentLeads) {
}
