# Build Log

## Day 1 — 2026-12-25
**Hours worked:** TODO
**Shipped today:**
- Initialized **TokenTrim** (Meterline LLM Cost Optimizer) with Next.js App Router, strict TypeScript, Tailwind CSS, and `shadcn/ui` base components.
- Configured ESLint, Prettier, Vitest, `.env.example`, and `.github/workflows/ci.yml` (lint, type-check, and tests on push to `main`).
- Created all 13 required root documentation stubs matching the assignment specification.
- Researched official provider pricing (2026-12-25) across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Together AI (open-weight Llama), and built typed `src/data/models.ts` and `src/data/tiers.ts` with automated validation tests.
- Built the pure deterministic cost engine in `src/engine/cost-engine.ts` (zero framework imports) with 6-step sequential lever math, Zod schemas in `src/lib/schemas/workload.ts`, and 12 new Vitest unit tests (16 total).
- Built Phase 3 plain-English AI intake: `/api/intake` route handler with Upstash Redis rate limiting + atomic $5/day spend cap (in-memory fallback when Redis env vars are absent), provider-agnostic `llm-client.ts`, prompt-injection delimiter isolation, `WorkloadIntake` review/edit UI with `Inferred`/`From text` badges, `PROMPTS.md`, and 4 route tests (20 total).
- Built Phase 4 multi-line workload form + results page: Zustand `persist` store, `react-hook-form` + Zod validation, grouped model picker, sliders with tooltips, emerald/slate fintech dark/light theme, lazy-loaded Recharts lever chart, per-line top-3 model comparisons, honesty/high-savings states, and expandable methodology section.
- Built Phase 5 backend, sharing & abuse protection: Supabase SQL migration with RLS separating `reports` (public, zero PII) from `leads` (private), `POST /api/reports` with nanoid(12), honeypot, rate limiting, optional Turnstile, and Resend email, public `/r/[id]` page with dynamic `next/og` Open Graph image, and `SaveReportCard` lead form.
- Completed Phase 6 documentation & QA: finished `README.md`, `ARCHITECTURE.md` (with 10k reports/day scaling plan), and drafted `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, and `METRICS.md` for author review. Verified mobile Lighthouse scores on production build: Performance 96, Accessibility 100, Best Practices 100.
- Redesigned `/` into a dark-first (`#0a0a0a`) landing page (Design System A) with Inter font, floating backdrop-blur header, CSS-only hero glow, 8 required sections, static OG image, and conditional device-history card; moved the interactive calculator + redesigned analytics dashboard (Design System B: `#00A1FF` / `#16CDC7`, 12-col grid, light/dark system theme, ranked lever split, top-3 table) to `/analyze` and `/r/[id]`. Verified mobile Lighthouse (`/` Perf 94–100, A11y 100, BP 100; `/analyze` Perf 87–96, A11y 96–100, BP 100) and added `results-helpers.test.ts` (27 tests total).

**Assumptions made:**
- Chose **TokenTrim** as the product name for Meterline's LLM Cost Optimizer.
- Used `npm` (v11.20.0) as the package manager since `pnpm` is not installed in the local environment.
- Configured `.env.example` with provider-agnostic `LLM_PROVIDER`, `LLM_MODEL`, and `LLM_API_KEY` so the intake LLM can be swapped without code changes.
- Treated `BUILD_LOG.md` hours and `CUSTOMER_CONVERSATIONS.md` as `TODO` placeholders for the author to fill in honestly.
- Selected Together AI instead of Groq for the hosted open-weight provider because Groq's Llama 3.1 8B / 3.3 70B models are currently gated behind Enterprise "Contact Sales" rather than public per-token pricing; marked Together AI Llama per-token prices as `UNVERIFIED` on the direct Together table (sourced via LiteLLM/AIPricing).
- Recorded DeepSeek's 2 active API models (`deepseek-v4-pro` and `deepseek-flash`) at off-peak USD rates (`deepseek-chat` and `deepseek-reasoner` are retired).
- Used 5-minute TTL cache write rates for Anthropic and short-context (<=272k) rates for OpenAI as the standard baseline in `models.ts`.
- Modeled prompt caching at a conservative 95% steady-state hit rate (5% write/miss) and applied caching strictly to the final chosen model(s) after downgrade and routing.
- Assumed task-dependent easy-request routing splits (`30%` for chat/summarisation/RAG, `40%` for classification/extraction, `15%` for code/agentic), disabled when `qualityRequirement === "must_stay_frontier"`.
- Reserved a conservative `$0.005` per `/api/intake` call against the `$5.00/day` global cap (atomic `INCRBY` in microdollars in Redis, with automatic rollback if over cap and an in-memory fallback for local dev/tests).
- Used `#9aa7b8` for dark-mode muted text on `#1A2537` cards (ensuring >= 4.5:1 WCAG contrast) and darkened tinted-chip text via `color-mix(in oklab, <accent> 45-55%, black)` in light mode.
- Pinned copyright year `2026` in `LandingFooter` to satisfy Next.js 16 Cache Components static prerendering of `/`.

## Day 3 — 2026-12-27
**Hours worked:** TODO
**Shipped today:**
- Diagnosed and fixed `POST /api/intake` 502 Bad Gateway in production: switched Gemini adapter to `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` with `x-goog-api-key` header auth (no `?key=` query param, no Vertex Express routing), added `runtime = "nodejs"` and `maxDuration = 25`, replaced generic 502s with typed error codes (`invalid_input`, `invalid_llm_output`, `rate_limited`, `provider_rate_limited`, `ai_paused`, `not_configured`, `provider_auth_failed`, `invalid_model`, `timeout`, `provider_error`), added secret-redacted structured logging, and built `scripts/check-llm.ts`.
- Verified live against Google AI Studio with `LLM_MODEL=gemini-3.5-flash-lite` (200 OK in 1.6s, parsed 2 lines for the support bot + nightly ticket tagging example).
- Expanded `src/app/api/intake/route.test.ts` to 9 tests (32 total across 7 files) and updated `TESTS.md`.

**Assumptions made:**
- `LLM_PROVIDER`, `LLM_MODEL`, and `LLM_API_KEY` are all required for AI intake; if any is missing, `/api/intake` returns `503 not_configured` and the UI falls back to the manual form.
- `gemini-2.5-flash` is deprecated/unavailable to new users (404 from Google API); `gemini-3.5-flash-lite` is the recommended active Flash-Lite model.

**Learned:**
- Google AI Studio `AQ.*` keys work directly on `generativelanguage.googleapis.com` when passed in the `x-goog-api-key` header—routing `AQ.*` keys to `aiplatform.googleapis.com` caused unnecessary 403s, and `gemini-2.5-flash` caused 404s.

**Stuck on:**
- Nothing blocking; awaiting Vercel env var update (`LLM_MODEL=gemini-3.5-flash-lite`) + redeploy.

**Tomorrow:**
- Final submission review (live Vercel URL, `CUSTOMER_CONVERSATIONS.md`, `RETRO.md`, and `README.md` screenshots).

**Learned:**
- Separating `/src/engine` with zero framework imports from day one keeps the deterministic cost math cleanly isolated from Next.js and AI intake.

**Stuck on:**
- Nothing blocking; awaiting Phase 0 review before starting Phase 1 pricing research.

**Tomorrow:**
- Phase 1: Research official provider pricing pages (`PRICING_SOURCES.md`) and benchmark-backed model tiers (`MODEL_TIERS.md`), and build `/src/data` with automated source-citation checks.
