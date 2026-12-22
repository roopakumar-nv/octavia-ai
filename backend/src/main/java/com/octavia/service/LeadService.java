package com.octavia.service;

import com.octavia.model.DashboardStats;
import com.octavia.model.Lead;
import com.octavia.model.LeadRequest;
import com.octavia.repository.LeadRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Lead storage backed by Spring Data JPA — survives restarts. */
@Service
public class LeadService {

    private final LeadRepository repository;

    public LeadService(LeadRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Lead create(LeadRequest request) {
        Lead lead = new Lead(
                UUID.randomUUID().toString(),
                request.name().trim(),
                request.email().trim(),
                request.company().trim(),
                request.teamSize(),
                request.message(),
                Instant.now());
        return repository.save(lead);
    }

    @Transactional(readOnly = true)
    public List<Lead> findAll() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public DashboardStats stats() {
        Instant startOfToday = LocalDate.now(ZoneId.systemDefault())
                .atStartOfDay(ZoneId.systemDefault())
                .toInstant();
        return new DashboardStats(
                repository.count(),
                repository.countByCreatedAtGreaterThanEqual(startOfToday),
                repository.findTop10ByOrderByCreatedAtDesc());
    }
}
