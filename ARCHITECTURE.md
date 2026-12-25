# Architecture — TokenTrim (Meterline LLM Cost Optimizer)

> [!NOTE]
> **Status:** Phase 0 stub. Will be expanded in Phase 5 (abuse protection & backend) and Phase 6 (full Mermaid diagram & 10k reports/day scaling plan).

## System Diagram

```mermaid
flowchart LR
  User["Visitor Browser"] --> UI["Next.js App Router UI"]
  UI -->|Plain-English Intake| API_Intake["/api/intake (Rate Limited + $5/day Cap)"]
  API_Intake --> LLM["Configured Small LLM"]
  UI -->|Deterministic Calc| Engine["/src/engine (Pure TypeScript)"]
  UI -->|Save Report + Lead| API_Report["/api/reports"]
  API_Report --> DB["Supabase Postgres (reports + leads)"]
  API_Report --> Email["Resend Transactional Email"]
```

## Stack Rationale
- **Next.js (App Router) + TypeScript (strict):** Unified full-stack framework with server route handlers for LLM/DB secrets, dynamic Open Graph image generation (`next/og`), and zero-config Vercel deployment.
- **Tailwind CSS + shadcn/ui:** Accessible, composable UI primitives without prebuilt dashboard templates.
- **Pure TypeScript Cost Engine (`/src/engine`):** Zero framework imports so pricing and recommendation logic is 100% deterministic, fast, and unit-testable.
- **Supabase Postgres + Upstash Redis + Resend:** Managed Postgres with RLS separating public `reports` from private `leads`, atomic Redis counters for rate-limiting and the $5/day LLM spend cap, and reliable transactional email.

## Data Flow (Plain-English Input to Report)
`TODO (Phase 3 / Phase 6)`

## Bounded LLM Cost & Latency
`TODO (Phase 3 / Phase 5)`

## Scaling to 10,000 Reports / Day
`TODO (Phase 6)`
