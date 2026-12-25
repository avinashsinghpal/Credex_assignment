# TokenTrim — LLM Cost Optimizer by Meterline

TokenTrim is a free LLM workload cost analyzer and optimizer built for engineering teams and founders shipping AI products. Describe your LLM workloads in plain English or via a structured form to get an instant, deterministic breakdown of model downgrades, smart routing, prompt caching, batch pricing, and Meterline committed-capacity savings—with a shareable report URL and dynamic Open Graph preview.

## Live Demo & Media

- **Deployed URL:** `TODO (add live Vercel URL after deployment)`
- **Demo Video:** `TODO (add Loom/YouTube link)`

### Screenshots
- `TODO: Screenshot 1 — Dark landing page (/) with hero, 6 savings levers, and example preview`
- `TODO: Screenshot 2 — Plain-English intake & review/edit screen (/analyze) with Inferred badges`
- `TODO: Screenshot 3 — Analytics results dashboard (/analyze) with KPIs, verdict, lever chart, and top-3 table`
- `TODO: Screenshot 4 — Public shareable report (/r/[id]) & dynamic Open Graph preview`

## Quick Start

### Prerequisites
- Node.js 20+
- npm 10+

### Install & Run Locally
```bash
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000`. The app works out of the box with no external keys (plain-English AI intake gracefully falls back to the manual form when `LLM_API_KEY` is unset, and report saving uses an in-memory store when Supabase env vars are unset).

### Verification
```bash
npm run lint
npm run typecheck
npm test
npm run build
```

### Environment Variables
See [`.env.example`](./.env.example) for all variables:
- **Intake LLM (server-only):** `LLM_PROVIDER` (`openai` | `anthropic` | `google`), `LLM_MODEL`, `LLM_API_KEY`, `DAILY_LLM_SPEND_CAP_USD` (default `5.00`)
- **Database (Supabase):** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Rate Limiting & Spend Cap (Upstash Redis):** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- **Transactional Email (Resend):** `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
- **Optional Bot Protection:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
- **App URL:** `NEXT_PUBLIC_APP_URL`

### Deploy to Vercel
1. Push `main` to GitHub and verify the **CI** workflow is green.
2. Run the SQL migration in [`supabase/migrations/20261225000000_init_reports_and_leads.sql`](./supabase/migrations/20261225000000_init_reports_and_leads.sql) on your Supabase project.
3. Import the repository in [Vercel](https://vercel.com/new), add the environment variables from `.env.example`, and deploy.

## Decisions

1. **Pure TypeScript cost engine isolated from Next.js & LLM intake (`/src/engine`)**
   - *Trade-off:* Keeping `/src/engine` framework-free meant duplicating a small amount of type mapping between Zod schemas and engine interfaces instead of importing Next/Zod directly into the math layer.
   - *Why:* Cost math must be 100% deterministic, auditable, and fast to unit-test without mocking HTTP or React. An LLM is used solely to parse messy plain-English descriptions into structured fields for user review.

2. **Strict sequential lever order (`downgrade -> routing -> caching -> batch -> committed`)**
   - *Trade-off:* Applying levers sequentially yields smaller headline savings than multiplying each lever independently against the original bill.
   - *Why:* Independent multiplication double-counts savings (e.g., claiming prompt-caching savings on an expensive model we just recommended replacing). Engineers who manage LLM budgets immediately spot and distrust inflated math.

3. **Two-table Supabase schema with RLS (`reports` vs `leads`) instead of one `reports` table**
   - *Trade-off:* Requires two inserts and a foreign-key join instead of a single table write.
   - *Why:* Public shareable URLs (`/r/[id]`) must never leak customer emails or company names. Separating `reports` (public `SELECT` via RLS) from `leads` (zero public `SELECT` policies, `service_role` write-only) enforces PII isolation at the database layer.

4. **Per-field `{ value, inferred }` markers with a mandatory Review step before calculating**
   - *Trade-off:* Adds one extra click between pasting plain English and seeing the savings chart.
   - *Why:* Users rarely know their exact token counts; the LLM has to estimate them. Showing `"Inferred"` vs `"From text"` badges before running the math builds trust and lets users correct bad guesses early.

5. **Provider-agnostic `fetch` LLM client + atomic Redis microdollar spend cap**
   - *Trade-off:* Writing lightweight `fetch` adapters for OpenAI, Anthropic, and Gemini instead of pulling in a heavy multi-provider SDK.
   - *Why:* Keeps the server bundle small, makes mocking trivial in Vitest, enforces a strict `10s` timeout and `max_tokens: 900`, and pairs with an atomic `INCRBY` microdollar cap (`$5.00/day`) that degrades cleanly to the manual form when hit.
