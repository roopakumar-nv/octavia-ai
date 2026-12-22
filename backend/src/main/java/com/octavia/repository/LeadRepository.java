package com.octavia.repository;

import com.octavia.model.Lead;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeadRepository extends JpaRepository<Lead, String> {

    List<Lead> findAllByOrderByCreatedAtDesc();

    List<Lead> findTop10ByOrderByCreatedAtDesc();

    long countByCreatedAtGreaterThanEqual(Instant from);
}
