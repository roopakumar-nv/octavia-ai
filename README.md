# Octavia AI — React + Java full-stack demo

An original AI customer-engagement landing experience inspired by modern
scroll-driven product sites: soft violet gradients, a grainy animated
octopus-like canvas visual, a chapter index, live-data / governance /
security storytelling, an interactive ROI calculator and a demo-request form.

All copy, branding and visuals are original placeholders. Rename **Octavia AI**
to your real brand before publishing (search the repo for `Octavia` / `octavia`).

## Architecture

```
imogen-inspired-react-java/
├── frontend/   React 18 + Vite single-page site (canvas animation, no image assets)
│   └── src/App.jsx        page, chapter nav, ROI calculator, lead form
├── backend/    Java 21 + Spring Boot 3.4 REST API (Maven)
│   └── src/main/java/com/octavia/
│       ├── api/           controllers + validation error handling
│       ├── config/        CORS for local development
│       ├── model/         request/response records
│       └── service/       ROI calculation, in-memory lead store
├── docker-compose.yml     frontend (nginx) + backend together
└── README.md
```

The frontend calls the backend for ROI calculation and lead submission, and
falls back gracefully (local ROI math, clear form message) if the API is offline.
In dev, Vite proxies `/api` to `http://localhost:8080`.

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
| POST   | `/api/leads`           | Store a demo request (validated, in-memory for demo)    |
| GET    | `/api/leads`           | List stored leads — demo only, protect before production|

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

## Notes before going live

- Leads are stored **in memory** and reset on restart. Add Spring Data JPA +
  PostgreSQL (or H2 for a small deploy) and protect `GET /api/leads`.
- Replace placeholder stats/copy with verified claims.
- Add analytics, a privacy policy and consent handling for the lead form.
- Push to your own Git remote when ready:

```bash
git remote add origin <your-repo-url>
git push -u origin main
```
