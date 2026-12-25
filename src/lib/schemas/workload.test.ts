import { describe, expect, it } from "vitest";
import { IntakeResponseSchema } from "./workload";

describe("LLM intake Zod schema validation", () => {
  it("accepts a valid multi-line LLM intake payload with per-field inferred markers", () => {
    const validPayload = {
      lines: [
        {
          label: "Customer Support Bot",
          modelId: { value: "gpt-6.3-astra", inferred: true },
          requestsPerMonth: { value: 40000, inferred: false },
          avgInputTokens: { value: 2500, inferred: true },
          avgOutputTokens: { value: 450, inferred: true },
          taskType: { value: "chat", inferred: false },
          qualityRequirement: { value: "good_enough", inferred: true },
          repeatedPrefixShare: { value: 0.7, inferred: true },
          batchEligibleShare: { value: 0, inferred: true },
        },
        {
          label: "Nightly Ticket Tagging",
          modelId: { value: "gpt-6.2-sol", inferred: true },
          requestsPerMonth: { value: 200000, inferred: false },
          avgInputTokens: { value: 800, inferred: true },
          avgOutputTokens: { value: 80, inferred: true },
          taskType: { value: "classification_extraction", inferred: false },
          qualityRequirement: { value: "cheapest_that_works", inferred: true },
          repeatedPrefixShare: { value: 0.5, inferred: true },
          batchEligibleShare: { value: 1.0, inferred: false },
        },
      ],
      summary: "Parsed 2 workload lines from description.",
    };

    const parsed = IntakeResponseSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.lines).toHaveLength(2);
      expect(parsed.data.lines[0].modelId.inferred).toBe(true);
      expect(parsed.data.lines[1].batchEligibleShare.value).toBe(1);
    }
  });

  it("rejects unknown or hallucinated model IDs", () => {
    const badModel = {
      lines: [
        {
          label: "Support Bot",
          modelId: { value: "gpt-99-mega-fake", inferred: true },
          requestsPerMonth: { value: 10000, inferred: false },
          avgInputTokens: { value: 1000, inferred: true },
          avgOutputTokens: { value: 300, inferred: true },
          taskType: { value: "chat", inferred: false },
          qualityRequirement: { value: "good_enough", inferred: true },
          repeatedPrefixShare: { value: 0.5, inferred: true },
          batchEligibleShare: { value: 0, inferred: true },
        },
      ],
    };

    const parsed = IntakeResponseSchema.safeParse(badModel);
    expect(parsed.success).toBe(false);
  });

  it("rejects out-of-range shares (> 1 or < 0) and negative token counts", () => {
    const badShares = {
      lines: [
        {
          label: "Nightly Job",
          modelId: { value: "claude-sonnet-5-6", inferred: false },
          requestsPerMonth: { value: 5000, inferred: false },
          avgInputTokens: { value: -100, inferred: true },
          avgOutputTokens: { value: 200, inferred: true },
          taskType: { value: "summarisation", inferred: false },
          qualityRequirement: { value: "good_enough", inferred: true },
          repeatedPrefixShare: { value: 1.5, inferred: true },
          batchEligibleShare: { value: 0.5, inferred: true },
        },
      ],
    };

    const parsed = IntakeResponseSchema.safeParse(badShares);
    expect(parsed.success).toBe(false);
  });

  it("rejects empty lines array or missing inferred boolean", () => {
    const emptyLines = { lines: [] };
    expect(IntakeResponseSchema.safeParse(emptyLines).success).toBe(false);

    const missingInferred = {
      lines: [
        {
          label: "Bot",
          modelId: { value: "gpt-6.2-sol" },
          requestsPerMonth: { value: 1000, inferred: false },
          avgInputTokens: { value: 500, inferred: true },
          avgOutputTokens: { value: 200, inferred: true },
          taskType: { value: "chat", inferred: false },
          qualityRequirement: { value: "good_enough", inferred: true },
          repeatedPrefixShare: { value: 0.2, inferred: true },
          batchEligibleShare: { value: 0, inferred: true },
        },
      ],
    };
    expect(IntakeResponseSchema.safeParse(missingInferred).success).toBe(false);
  });
});
