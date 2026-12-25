# Architecture — TokenTrim (Meterline LLM Cost Optimizer)

## System Diagram

```mermaid
flowchart LR
  User["Visitor Browser (Zustand persist)"] -->|1. Plain English| API_Intake["POST /api/intake"]
  API_Intake -->|Rate Limit + $5/day Cap| Redis["Upstash Redis"]
  API_Intake -->|Sanitized Prompt| LLM["Small LLM (OpenAI / Anthropic / Gemini)"]
  LLM -->|Structured JSON + Zod| API_Intake
  API_Intake -->|Extracted Fields + inferred flags| User

  User -->|2. Review & Calculate| Engine["/src/engine (Pure TypeScript)"]
  Engine -->|3. Deterministic Breakdown| User

  User -->|4. Save & Share| API_Reports["POST /api/reports"]
  API_Reports -->|Rate Limit| Redis
  API_Reports -->|Server Re-calc| Engine
  API_Reports -->|Sanitized Report| DB_Reports["Supabase: public.reports (RLS SELECT)"]
  API_Reports -->|PII Lead| DB_Leads["Supabase: public.leads (No public SELECT)"]
  API_Reports -->|Share Link| Resend["Resend Transactional Email"]

  Visitor2["Social / Slack / X"] -->|GET /r/id| SharePage["/r/[id] + next/og ImageResponse"]
  SharePage --> DB_Reports
```

## Data Flow: Plain-English Input to Final Report

1. **Intake (Optional AI):** Visitor types a workload description (up to 1,500 chars) and clicks *Parse my workload*. `POST /api/intake` strips control characters, checks Upstash Redis per-IP rate limits (5 req/min) and the atomic `$5.00/day` global spend cap, wraps the text in `<workload_description>` delimiters, and calls the configured small LLM (`max_tokens: 900`, `10s` timeout, max 1 retry).
2. **Validation & Review:** The response is validated against `IntakeResponseSchema` (Zod). Every field carries `inferred: boolean`. The UI renders the editable form with `Inferred` / `From text` badges **before** any cost math runs. If AI fails, times out, or hits the cap, the UI falls back to the manual form with a clear alert.
3. **Deterministic Calculation:** On submit, `/src/engine/cost-engine.ts` computes current cost, model downgrade, easy-request routing, prompt caching (on final chosen models only), batch pricing, and Meterline's 20% committed-capacity discount in a strict telescoping order. State persists in `localStorage` via Zustand `persist`.
4. **Lead Capture & Sharing:** After viewing results, the visitor can enter their email (plus optional company, role, spend band) to save and email the report. `POST /api/reports` validates the honeypot and optional Turnstile token, recomputes `analyzeWorkload` server-side, generates a 12-char `nanoid`, writes sanitized results to `public.reports` and PII to `public.leads`, emails the link via Resend, and returns `/r/[id]`.
5. **Growth Loop (`/r/[id]`):** Public visitors see the sanitized breakdown, a dynamic `next/og` PNG card showing projected annual savings, and a *"Run your own"* CTA.

## Stack Rationale
- **Next.js (App Router) + TypeScript (strict):** Single deployment on Vercel with server route handlers for secrets (`LLM_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`), Partial Prerendering on `/r/[id]`, and built-in `next/og` image generation.
- **Tailwind CSS + shadcn/ui:** Full control over layout, WCAG contrast, keyboard navigation, and lazy-loaded Recharts visualizations without prebuilt dashboard bloat.
- **Pure TypeScript Engine (`/src/engine`):** Zero framework imports keep the cost math deterministic, portable, and trivially unit-tested in Vitest.
- **Zustand `persist` + `react-hook-form` + Zod:** Same Zod schemas validate both client forms and server LLM/API payloads; `localStorage` prevents losing multi-line inputs on reload.
- **Supabase Postgres + Upstash Redis + Resend:** Managed RLS-enforced PII isolation, atomic microdollar counters for hard cost safety, and reliable transactional email.

## Bounded LLM Cost & Latency
- **Input & output bounds:** `/api/intake` enforces a `10–1,500` character limit on user descriptions, `max_tokens: 900`, `temperature: 0`, a `10s` `AbortSignal.timeout`, and at most `1` retry.
- **Per-IP rate limiting:** `@upstash/ratelimit` sliding window (`5 requests / 60s` per IP) on both `/api/intake` and `/api/reports` (with an in-memory fallback when Upstash Redis env vars are absent).
- **Atomic $5/day global spend cap:** Before invoking the LLM, `reserveDailyLlmSpend()` atomically increments `tokentrim:llm_spend:YYYY-MM-DD` in Redis by `$0.005` (`5,000` microdollars). If the new total exceeds `DAILY_LLM_SPEND_CAP_USD` (`$5.00`), it rolls back with `DECRBY` and returns `429` (`DAILY_CAP_REACHED` — `"AI intake paused"`). The UI immediately falls back to the manual form so the app remains 100% functional with AI off.
- **Lead-form abuse protection:** Zod validation, per-IP rate limiting (`5/min`), hidden honeypot field (`website` — non-empty submissions are silently dropped without DB writes or emails), optional Cloudflare Turnstile verification (`TURNSTILE_SECRET_KEY`), and server-side recomputation of `analyzeWorkload` so clients cannot forge savings figures.
- **PII isolation (Supabase RLS):** `public.reports` stores only sanitized workload lines and savings totals (public `SELECT` via unguessable `nanoid(12)`). `public.leads` stores email, company, role, and spend band with **zero** public `SELECT` policies—only `SUPABASE_SERVICE_ROLE_KEY` on the server can write to either table.

## What Changes at 10,000 Reports / Day
At 10,000 reports/day (~0.12 req/s average, ~2–5 req/s peak), the architecture scales cleanly with four targeted upgrades:
1. **Hash-deduplicated intake cache:** Cache normalized plain-English descriptions (SHA-256 hash) in Redis for 24h so viral example/template pastes don't re-hit the LLM or burn the daily cap.
2. **Async email queue:** Move Resend email dispatch off the `POST /api/reports` request path into a background queue (e.g. Upstash QStash or Vercel Queues) with retries so DB writes never block on SMTP/API latency.
3. **CDN-cached OG images & reports:** Add `Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800` on `/r/[id]/opengraph-image` (reports are immutable once created) so social crawlers hit Edge cache instead of invoking `next/og` repeatedly.
4. **DB partitioning & read replicas:** Index `reports(created_at)` and archive cold `reports` JSONB payloads >90 days to object storage if Postgres storage grows, while keeping `leads` synced to Meterline's CRM via webhook.
