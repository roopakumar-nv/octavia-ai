package com.octavia.service;

import com.octavia.model.ChatResponse;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;

/**
 * Rule/keyword-based assistant that answers questions about Octavia.
 * No external AI API or keys — deterministic, fast and demo-safe.
 * Each topic carries trigger keywords; the best-scoring topic wins.
 */
@Service
public class ChatService {

    private record Topic(String id, List<String> keywords, String reply, List<String> suggestions) {
    }

    private static final List<String> DEFAULT_SUGGESTIONS = List.of(
            "What can Octavia do?",
            "How does the ROI calculator work?",
            "Is my customer data secure?",
            "How do I book a demo?");

    private static final List<Topic> TOPICS = List.of(
            new Topic("greeting",
                    List.of("hello", "hi", "hey", "vanakkam", "namaste"),
                    "Hello! I'm the Octavia assistant. Ask me about capabilities, ROI, security, "
                            + "governance, pricing or booking a demo — or tap a suggestion below.",
                    DEFAULT_SUGGESTIONS),
            new Topic("capabilities",
                    List.of("capabilit", "what can", "features", "do you do", "journeys", "conversational",
                            "experiment", "churn", "copilot", "signal"),
                    "Octavia brings six capabilities together: adaptive journeys that reshape around live "
                            + "intent, conversational care across chat/email/voice with human handoff, signal "
                            + "stitching across product, billing and support, an experiment studio for tone and "
                            + "timing, revenue-moment detection (churn risk, expansion cues), and a team copilot "
                            + "with summaries and suggested replies. Scroll to the Capabilities chapter to see each one.",
                    List.of("How does live data work?", "What about governance?", "Show me the ROI")),
            new Topic("live-data",
                    List.of("live data", "real time", "real-time", "streaming", "events", "timeline", "intent", "sentiment"),
                    "Clicks, carts, tickets, calls and renewals stream into one customer timeline with "
                            + "sub-second ingestion. Identity is resolved across devices and channels, and intent "
                            + "plus sentiment are scored on every interaction — so a frustrated repeat visitor is "
                            + "never treated like a curious first-timer.",
                    List.of("What can Octavia do?", "Is my data secure?", "Book a demo")),
            new Topic("roi",
                    List.of("roi", "return", "savings", "save", "benefit", "calculator", "worth", "cost saving"),
                    "The ROI calculator on this page estimates monthly benefit from two parts: support "
                            + "savings (tickets resolved automatically × your cost per ticket) and revenue lift "
                            + "(customers reached × conversion lift). Drag the sliders in the ROI chapter and hit "
                            + "\"Recalculate with Java API\" — the Spring Boot backend does the maths. Typical "
                            + "demo numbers show 38% fewer repetitive tickets and 2.4× faster first response.",
                    List.of("What does Octavia cost?", "How do I book a demo?", "What can Octavia do?")),
            new Topic("pricing",
                    List.of("price", "pricing", "cost", "plan", "subscription", "pay", "charges", "fee"),
                    "Pricing depends on customer volume and channels, so there is no public price list in "
                            + "this demo. The fastest way to get a real number is a demo: share your team size "
                            + "and monthly ticket volume in the demo form below, and the estimate can be modelled "
                            + "against the ROI calculator on this page.",
                    List.of("How does the ROI calculator work?", "Book a demo", "Is my data secure?")),
            new Topic("security",
                    List.of("security", "secure", "privacy", "encrypt", "gdpr", "data protection", "residency", "sso", "audit"),
                    "Customer data is encrypted in transit and at rest, access is role-based with SSO/SCIM, "
                            + "and regional data residency is available. Your data never trains models for anyone "
                            + "else, every automated action is audit-logged, and independent penetration testing "
                            + "runs twice a year. See the Security chapter for the full list.",
                    List.of("What about governance?", "What can Octavia do?", "Book a demo")),
            new Topic("governance",
                    List.of("governance", "guardrail", "approval", "control", "brand voice", "escalation", "rules", "human"),
                    "Governance means autonomy with a paper trail: you set readable guardrails once — brand "
                            + "voice, discount and refund limits, escalation thresholds, banned topics — and Octavia "
                            + "acts inside them, explains every decision, and asks a human before anything "
                            + "irreversible. Actions are logged, reviewable and reversible.",
                    List.of("Is my data secure?", "How does live data work?", "Book a demo")),
            new Topic("demo",
                    List.of("demo", "book", "trial", "try", "contact", "talk", "sales", "get started", "start"),
                    "You can book a demo right on this page: scroll to the Demo chapter, fill in your name, "
                            + "work email, company and team size, and your request is saved to the database — it "
                            + "will appear in the dashboard below. Bring one messy customer journey and we will "
                            + "map where Octavia would act.",
                    List.of("What can Octavia do?", "What does Octavia cost?", "Show me the ROI")),
            new Topic("dashboard",
                    List.of("dashboard", "leads", "requests", "database", "stored", "saved"),
                    "Demo requests submitted on this page are stored in a database (Spring Data JPA with an "
                            + "H2 file database), so they survive restarts. The dashboard chapter below shows "
                            + "total leads, leads today and the most recent requests, served by "
                            + "GET /api/dashboard/stats.",
                    List.of("Book a demo", "What can Octavia do?", "Is my data secure?")),
            new Topic("tech",
                    List.of("tech", "stack", "java", "react", "spring", "built", "technology", "api"),
                    "This site itself is the proof: a React + Vite frontend talking to a Java 21 Spring Boot "
                            + "API. The ROI calculator, this chat assistant, lead capture and the dashboard all "
                            + "run through REST endpoints (/api/roi/calculate, /api/chat, /api/leads, "
                            + "/api/dashboard/stats), with leads persisted via Spring Data JPA.",
                    List.of("What can Octavia do?", "Book a demo", "Show me the ROI")),
            new Topic("thanks",
                    List.of("thank", "thanks", "great", "nice", "super", "awesome"),
                    "You're welcome! If you'd like to see Octavia on your own customer journey, the demo "
                            + "form below takes under a minute.",
                    DEFAULT_SUGGESTIONS));

    private static final Map<String, Integer> WORD_WEIGHT = Map.of("roi", 3, "demo", 3, "security", 3);

    public ChatResponse answer(String message) {
        String text = message == null ? "" : message.toLowerCase(Locale.ROOT).trim();
        Topic best = null;
        int bestScore = 0;
        for (Topic topic : TOPICS) {
            int score = 0;
            for (String keyword : topic.keywords()) {
                if (text.contains(keyword)) {
                    score += WORD_WEIGHT.getOrDefault(keyword, keyword.contains(" ") ? 2 : 1);
                }
            }
            // Greetings only win when nothing substantive matched.
            if (topic.id().equals("greeting") && bestScore > 0) {
                continue;
            }
            if (score > bestScore) {
                bestScore = score;
                best = topic;
            }
        }
        if (best == null || bestScore == 0) {
            return new ChatResponse(
                    "I can help with Octavia's capabilities, live data, ROI, pricing, security, "
                            + "governance and booking a demo. Try one of the suggestions below, or rephrase "
                            + "your question with one of those topics.",
                    "fallback",
                    DEFAULT_SUGGESTIONS);
        }
        return new ChatResponse(best.reply(), best.id(), best.suggestions());
    }
}
