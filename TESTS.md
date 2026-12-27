# Automated Tests

> [!NOTE]
> **Status:** Phase 0 smoke test setup. Cost engine and Zod validation suites will be added in Phases 1–3.

## How to Run
```bash
npm test
```

## Test Inventory

| File | Coverage | Status |
| --- | --- | --- |
| `src/lib/smoke.test.ts` | Baseline Vitest runner sanity check (1 test) | Active |
| `src/data/models.test.ts` | Phase 1: Pricing source URL, checked date, and task tier coverage enforcement (3 tests) | Active |
| `src/engine/cost-engine.test.ts` | Phase 2: Deterministic cost math, non-double-counting, caching-zero on replaced models, 0-request/already-cheapest/no-batch edge cases, frontier constraint, low/high savings flags (8 tests) | Active |
| `src/lib/schemas/workload.test.ts` | Phase 2/3: Zod schema validation of LLM intake output (valid multi-line, invalid modelId, out-of-range shares, missing inferred marker) (4 tests) | Active |
| `src/app/api/intake/route.test.ts` | Phase 3 + intake fix: `/api/intake` route handler (`x-goog-api-key` header auth, 2-line parse, `invalid_input`, `not_configured`, 401 `provider_auth_failed` + key redaction, 404 `invalid_model`, 429 `provider_rate_limited`, 504 `timeout`, 422 `invalid_llm_output` after 1 retry, 503 `ai_paused`) (9 tests) | Active |
| `src/app/api/reports/route.test.ts` | Phase 5: `/api/reports` route handler (PII separation between `reports` and `leads`, honeypot silent drop, email validation) (3 tests) | Active |
| `src/lib/results-helpers.test.ts` | Phase 6 UI: `formatUsd`, reduction percentage, verdict thresholds (`< $50`, `$50–$1,000`, `> $1,000`), and ranked lever split (4 tests) | Active |
