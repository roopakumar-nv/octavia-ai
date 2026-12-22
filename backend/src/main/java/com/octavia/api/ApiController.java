package com.octavia.api;

import com.octavia.model.ChatRequest;
import com.octavia.model.ChatResponse;
import com.octavia.model.DashboardStats;
import com.octavia.model.Lead;
import com.octavia.model.LeadRequest;
import com.octavia.model.RoiRequest;
import com.octavia.model.RoiResponse;
import com.octavia.service.ChatService;
import com.octavia.service.LeadService;
import com.octavia.service.RoiService;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final RoiService roiService;
    private final LeadService leadService;
    private final ChatService chatService;

    public ApiController(RoiService roiService, LeadService leadService, ChatService chatService) {
        this.roiService = roiService;
        this.leadService = leadService;
        this.chatService = chatService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "ok",
                "service", "octavia-api",
                "timestamp", Instant.now().toString());
    }

    @GetMapping("/content/sections")
    public List<Map<String, String>> sections() {
        return List.of(
                Map.of("id", "live-data", "title", "Live data",
                        "summary", "Streaming customer signals stitched into one timeline."),
                Map.of("id", "capabilities", "title", "Capabilities",
                        "summary", "Adaptive journeys, conversational care and experiment tooling."),
                Map.of("id", "governance", "title", "Governance",
                        "summary", "Readable guardrails, approvals and a full audit trail."),
                Map.of("id", "security", "title", "Security",
                        "summary", "Encryption, role-based access and regional residency."),
                Map.of("id", "roi", "title", "ROI",
                        "summary", "A transparent estimator for support savings and revenue lift."));
    }

    @PostMapping("/roi/calculate")
    public RoiResponse calculateRoi(@Valid @RequestBody RoiRequest request) {
        return roiService.calculate(request);
    }

    @PostMapping("/leads")
    @ResponseStatus(HttpStatus.CREATED)
    public Lead createLead(@Valid @RequestBody LeadRequest request) {
        return leadService.create(request);
    }

    /** Demo convenience only — remove or protect with auth in production. */
    @GetMapping("/leads")
    public List<Lead> listLeads() {
        return leadService.findAll();
    }

    /** Rule-based assistant answering questions about Octavia. */
    @PostMapping("/chat")
    public ChatResponse chat(@Valid @RequestBody ChatRequest request) {
        return chatService.answer(request.message());
    }

    /** Lead totals and recent demo requests for the dashboard view. */
    @GetMapping("/dashboard/stats")
    public DashboardStats dashboardStats() {
        return leadService.stats();
    }
}
