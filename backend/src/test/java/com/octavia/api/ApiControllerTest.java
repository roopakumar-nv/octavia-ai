package com.octavia.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ApiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthReturnsOk() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    void roiCalculationMatchesFormula() throws Exception {
        String body = """
                {"customers":50000,"monthlyTickets":12000,"agentCostPerTicket":180,
                 "automationRate":45,"conversionLift":8,"avgOrderValue":2400}
                """;
        mockMvc.perform(post("/api/roi/calculate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlySupportSavings").value(972000.0))
                .andExpect(jsonPath("$.monthlyRevenueLift").value(192000.0))
                .andExpect(jsonPath("$.annualBenefit").value(13968000.0));
    }

    @Test
    void leadIsValidatedAndStored() throws Exception {
        String body = """
                {"name":"RK","email":"rk@example.com","company":"Example Co",
                 "teamSize":"11–50","message":"Show me the demo"}
                """;
        mockMvc.perform(post("/api/leads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.company").value("Example Co"));
    }

    @Test
    void chatAnswersCapabilityQuestions() throws Exception {
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"What can Octavia do?\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.topic").value("capabilities"))
                .andExpect(jsonPath("$.reply").isNotEmpty())
                .andExpect(jsonPath("$.suggestions").isArray());
    }

    @Test
    void chatFallsBackGracefully() throws Exception {
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"zqxjkvb\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.topic").value("fallback"));
    }

    @Test
    void chatRejectsBlankMessage() throws Exception {
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void dashboardStatsReflectSavedLeads() throws Exception {
        String body = """
                {"name":"Dash RK","email":"dash@example.com","company":"Dashboard Co",
                 "teamSize":"11-50","message":"Stats check"}
                """;
        mockMvc.perform(post("/api/leads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());
        mockMvc.perform(get("/api/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLeads").isNumber())
                .andExpect(jsonPath("$.leadsToday").isNumber())
                .andExpect(jsonPath("$.recentLeads[0].company").isNotEmpty());
        mockMvc.perform(get("/api/leads"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").isNotEmpty());
    }

    @Test
    void invalidLeadIsRejected() throws Exception {
        String body = "{\"name\":\"\",\"email\":\"not-an-email\",\"company\":\"\"}";
        mockMvc.perform(post("/api/leads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }
}
