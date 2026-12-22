# Octavia AI — React + Java full-stack demo

An original AI customer-engagement landing experience inspired by modern
scroll-driven product sites: soft violet gradients, a grainy animated
octopus-like canvas visual, a chapter index, live-data / governance /
security storytelling, an interactive ROI calculator, a demo-request form,
a working chat assistant and a live leads dashboard backed by a database.

All copy, branding and visuals are original placeholders. Rename **Octavia AI**
to your real brand before publishing (search the repo for `Octavia` / `octavia`).

## Architecture

```
imogen-inspired-react-java/
├── frontend/   React 18 + Vite single-page site (canvas animation, no image assets)
│   └── src/App.jsx        page, chapter nav, ROI calculator, lead form, chat, dashboard
├── backend/    Java 21 + Spring Boot 3.4 REST API (Maven)
│   └── src/main/java/com/octavia/
│       ├── api/           controllers + validation error handling
│       ├── config/        CORS for local development
│       ├── model/         request/response records + Lead JPA entity
│       ├── repository/    Spring Data JPA lead repository
│       └── service/       ROI calculation, lead persistence, chat engine
├── docker-compose.yml     frontend (nginx) + backend together
└── README.md
```

The frontend calls the backend for ROI calculation, lead submission, chat
answers and dashboard stats, and falls back gracefully (local ROI math, local
chat answers, clear offline messages) if the API is offline — e.g. on the
GitHub Pages build, which has no server behind it.
In dev, Vite proxies `/api` to `http://localhost:8080`.

## Chat assistant

`POST /api/chat` answers questions about Octavia (capabilities, live data,
ROI, pricing, security, governance, demos) with a deterministic rule/keyword
engine in Java — no external AI API or keys. The frontend chat widget shows
message bubbles, suggested questions and a typing indicator, and mirrors the
answers locally when the backend is unreachable.

## Database & dashboard

Leads are persisted with **Spring Data JPA** in an **H2 file database**
(`backend/data/octavia.mv.db`, gitignored), so demo requests survive backend
restarts. `GET /api/dashboard/stats` returns total leads, leads received
today and the 10 most recent requests; the dashboard section renders them as
stat cards plus a table (stacked cards on mobile). Point `DB_URL` at
PostgreSQL for a real production deploy.

## Prerequisites

- Node.js 20+ and npm (frontend)
- JDK 21 and Maven 3.9+ (backend) — or use the Maven wrapper: `./mvnw`
- Optional: Docker + Docker Compose

## Run locally

Backend (terminal 1):

```bash
cd backend
./mvnw spring-boot:run        # or: mvn spring-boot:run
# API on http://localhost:8080
```

Frontend (terminal 2):

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

Production build check:

```bash
cd frontend && npm run build
cd ../backend && ./mvnw test
```

## Run with Docker

```bash
docker compose up --build
# Frontend http://localhost:5173 · API http://localhost:8080/api/health
```

## API

| Method | Endpoint               | Description                                             |
|--------|------------------------|---------------------------------------------------------|
| GET    | `/api/health`          | Service status                                          |
| GET    | `/api/content/sections`| Section metadata for the landing page                   |
| POST   | `/api/roi/calculate`   | ROI estimate from customers/tickets/rates (validated)   |
| POST   | `/api/leads`           | Store a demo request in the database (validated)        |
| GET    | `/api/leads`           | List stored leads — demo only, protect before production|
| POST   | `/api/chat`            | Ask the Octavia assistant (rule-based, no API keys)     |
| GET    | `/api/dashboard/stats` | Total leads, leads today, 10 most recent demo requests  |

Example:

```bash
curl -X POST http://localhost:8080/api/roi/calculate \
  -H 'Content-Type: application/json' \
  -d '{"customers":50000,"monthlyTickets":12000,"agentCostPerTicket":180,
       "automationRate":45,"conversionLift":8,"avgOrderValue":2400}'
```

## Configuration

Backend environment variables:

- `PORT` — API port (default `8080`)
- `CORS_ALLOWED_ORIGINS` — comma-separated frontend origins
  (default `http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173`)
- `DB_URL` — JDBC URL (default `jdbc:h2:file:./data/octavia`)
- `DB_USERNAME` / `DB_PASSWORD` — database credentials (default `sa` / empty)

## Notes before going live

- Leads persist in the H2 file database. For production, switch `DB_URL` to
  PostgreSQL and protect `GET /api/leads` and `GET /api/dashboard/stats`
  with authentication — they expose submitter contact details.
- Replace placeholder stats/copy with verified claims.
- Add analytics, a privacy policy and consent handling for the lead form.
- Push to your own Git remote when ready:

```bash
git remote add origin <your-repo-url>
git push -u origin main
```
