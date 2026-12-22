package com.octavia.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** A demo-request lead, persisted with Spring Data JPA (H2 file DB by default). */
@Entity
@Table(name = "leads")
public class Lead {

    @Id
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 200)
    private String email;

    @Column(nullable = false, length = 200)
    private String company;

    @Column(length = 40)
    private String teamSize;

    @Column(length = 2000)
    private String message;

    @Column(nullable = false)
    private Instant createdAt;

    protected Lead() {
        // JPA
    }

    public Lead(String id, String name, String email, String company,
                String teamSize, String message, Instant createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.company = company;
        this.teamSize = teamSize;
        this.message = message;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getCompany() { return company; }
    public String getTeamSize() { return teamSize; }
    public String getMessage() { return message; }
    public Instant getCreatedAt() { return createdAt; }
}
