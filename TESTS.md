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
| `src/lib/smoke.test.ts` | Baseline Vitest runner sanity check | Active |
| `src/data/models.test.ts` | Phase 1: Pricing source URL, checked date, and task tier coverage enforcement | Active |
| `src/engine/cost-engine.test.ts` | Phase 2: Deterministic cost math, non-double-counting, edge cases | Planned |
| `src/lib/schemas/intake.test.ts` | Phase 3: Zod schema validation of LLM intake output | Planned |
