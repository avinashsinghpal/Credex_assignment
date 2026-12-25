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
- **Input & output bounds:** `/api/intake` enforces a `10–1,500` character limit on user descriptions, `max_tokens: 900`, `temperature: 0`, a `10s` `AbortSignal.timeout`, and at most `1` retry.
- **Per-IP rate limiting:** `@upstash/ratelimit` sliding window (`5 requests / 60s` per IP) on both `/api/intake` and `/api/reports` (with an in-memory fallback when Upstash Redis env vars are absent).
- **Atomic $5/day global spend cap:** Before invoking the LLM, `reserveDailyLlmSpend()` atomically increments `tokentrim:llm_spend:YYYY-MM-DD` in Redis by `$0.005` (`5,000` microdollars). If the new total exceeds `DAILY_LLM_SPEND_CAP_USD` (`$5.00`), it rolls back with `DECRBY` and returns `429` (`DAILY_CAP_REACHED` — `"AI intake paused"`). The UI immediately falls back to the manual form so the app remains 100% functional with AI off.
- **Lead-form abuse protection:** Zod validation, per-IP rate limiting (`5/min`), hidden honeypot field (`website` — non-empty submissions are silently dropped without DB writes or emails), optional Cloudflare Turnstile verification (`TURNSTILE_SECRET_KEY`), and server-side recomputation of `analyzeWorkload` so clients cannot forge savings figures.
- **PII isolation (Supabase RLS):** `public.reports` stores only sanitized workload lines and savings totals (public `SELECT` via unguessable `nanoid(12)`). `public.leads` stores email, company, role, and spend band with **zero** public `SELECT` policies—only `SUPABASE_SERVICE_ROLE_KEY` on the server can write to either table.

## Scaling to 10,000 Reports / Day
`TODO (Phase 6)`
