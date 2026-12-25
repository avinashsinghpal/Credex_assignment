import { describe, expect, it } from "vitest";
import {
  formatUsd,
  getRankedLeverSplit,
  getSavingsReductionPercent,
  getVerdictTier,
} from "./results-helpers";

describe("results formatting and verdict helpers", () => {
  it("formats USD with cents below $100 and whole dollars at/above $100", () => {
    expect(formatUsd(0)).toBe("$0.00");
    expect(formatUsd(42.5)).toBe("$42.50");
    expect(formatUsd(1250.4)).toBe("$1,250");
  });

  it("calculates savings reduction percentage safely", () => {
    expect(getSavingsReductionPercent(2000, 1500)).toBe(75);
    expect(getSavingsReductionPercent(0, 100)).toBe(0);
    expect(getSavingsReductionPercent(500, 0)).toBe(0);
  });

  it("maps monthly savings to the exact verdict tiers (< $50, $50-$1,000, > $1,000)", () => {
    expect(getVerdictTier(49.99).kind).toBe("low");
    expect(getVerdictTier(50).kind).toBe("moderate");
    expect(getVerdictTier(1000).kind).toBe("moderate");
    expect(getVerdictTier(1000.01).kind).toBe("high");
  });

  it("ranks levers descending by dollar savings and computes percentage split", () => {
    const ranked = getRankedLeverSplit(
      {
        downgrade: 500,
        routing: 100,
        caching: 200,
        batch: 50,
        committedCapacity: 150,
      },
      1000
    );

    expect(ranked.map((r) => r.key)).toEqual([
      "downgrade",
      "caching",
      "committedCapacity",
      "routing",
      "batch",
    ]);
    const pctSum = ranked.reduce((acc, item) => acc + item.percentOfSavings, 0);
    expect(pctSum).toBeCloseTo(100, 6);
  });
});
