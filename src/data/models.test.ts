import { describe, expect, it } from "vitest";
import { MODELS, type ProviderId } from "./models";
import { MODEL_TIERS_BY_TASK, TASK_TYPES } from "./tiers";

describe("models & pricing data integrity", () => {
  it("covers all 6 required providers", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    const required: ProviderId[] = [
      "openai",
      "anthropic",
      "google",
      "mistral",
      "deepseek",
      "together",
    ];
    for (const provider of required) {
      expect(providers.has(provider)).toBe(true);
    }
  });

  it("ensures every model has a valid sourceUrl and YYYY-MM-DD checkedDate", () => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    for (const model of MODELS) {
      expect(model.sourceUrl, `${model.id} missing sourceUrl`).toMatch(/^https:\/\//);
      expect(model.checkedDate, `${model.id} invalid checkedDate`).toMatch(dateRegex);
      expect(model.inputPricePer1M).toBeGreaterThanOrEqual(0);
      expect(model.outputPricePer1M).toBeGreaterThanOrEqual(0);
      expect(model.batchDiscount).toBeGreaterThanOrEqual(0);
      expect(model.batchDiscount).toBeLessThanOrEqual(1);
      expect(model.contextWindow).toBeGreaterThan(0);
    }
  });

  it("ensures every model has an explicit tier placement for every task type", () => {
    const modelIds = new Set(MODELS.map((m) => m.id));
    for (const task of TASK_TYPES) {
      const placements = MODEL_TIERS_BY_TASK[task.id];
      const placedIds = new Set(placements.map((p) => p.modelId));
      for (const id of modelIds) {
        expect(placedIds.has(id), `${id} missing from ${task.id} tiers`).toBe(true);
      }
      for (const placement of placements) {
        expect(placement.sourceUrl).toMatch(/^https:\/\//);
        expect(placement.rationale.length).toBeGreaterThan(10);
      }
    }
  });
});
