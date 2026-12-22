package com.octavia.service;

import com.octavia.model.Lead;
import com.octavia.model.LeadRequest;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Service;

/**
 * Demo-grade in-memory lead store. Swap for a database repository
 * (Spring Data JPA + PostgreSQL/H2) before real production use.
 */
@Service
public class LeadService {

    private final List<Lead> leads = new CopyOnWriteArrayList<>();

    public Lead create(LeadRequest request) {
        Lead lead = new Lead(
                UUID.randomUUID().toString(),
                request.name().trim(),
                request.email().trim(),
                request.company().trim(),
                request.teamSize(),
                request.message(),
                Instant.now());
        leads.add(lead);
        return lead;
    }

    public List<Lead> findAll() {
        return List.copyOf(leads);
    }
}
