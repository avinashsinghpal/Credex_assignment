import type { LeverSavings } from "@/engine";

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function getSavingsReductionPercent(
  currentMonthly: number,
  monthlySavings: number
): number {
  if (currentMonthly <= 0 || monthlySavings <= 0) return 0;
  return Math.round((monthlySavings / currentMonthly) * 100);
}

export type VerdictKind = "high" | "moderate" | "low";

export interface VerdictInfo {
  kind: VerdictKind;
  badge: string;
  headline: string;
  body: string;
  ctaLabel?: string;
}

export function getVerdictTier(monthlySavings: number): VerdictInfo {
  if (monthlySavings > 1000) {
    return {
      kind: "high",
      badge: "High-Savings Opportunity",
      headline: "Capture more savings with committed capacity",
      body: `You have ${formatUsd(monthlySavings)}/mo (${formatUsd(monthlySavings * 12)}/yr) in recoverable spend. Meterline combines a 20% committed-use discount with automated small-model routing.`,
      ctaLabel: "Save report & book call",
    };
  }
  if (monthlySavings >= 50) {
    return {
      kind: "moderate",
      badge: "Actionable Savings",
      headline: "Solid optimization upside across your stack",
      body: `Applying the recommended model, caching, and batch changes saves ${formatUsd(monthlySavings)}/mo without compromising your quality requirements.`,
    };
  }
  return {
    kind: "low",
    badge: "Already Efficient",
    headline: "Your stack is already lean — no invented savings",
    body: `Estimated savings are under $50/mo (${formatUsd(monthlySavings)}/mo). Migration overhead likely outweighs the gain right now, so we can notify you when provider prices drop.`,
    ctaLabel: "Tell me when prices drop",
  };
}

export interface RankedLeverItem {
  key: keyof LeverSavings;
  label: string;
  amount: number;
  percentOfSavings: number;
  colorVar: string;
  chipClass: string;
}

export function getRankedLeverSplit(
  leverTotals: LeverSavings,
  totalMonthlySavings: number
): RankedLeverItem[] {
  const denom = totalMonthlySavings > 0 ? totalMonthlySavings : 1;
  const items: RankedLeverItem[] = [
    {
      key: "downgrade",
      label: "Model Downgrade",
      amount: leverTotals.downgrade,
      percentOfSavings: (leverTotals.downgrade / denom) * 100,
      colorVar: "var(--chart-1)",
      chipClass: "chip-primary",
    },
    {
      key: "routing",
      label: "Smart Routing",
      amount: leverTotals.routing,
      percentOfSavings: (leverTotals.routing / denom) * 100,
      colorVar: "var(--chart-2)",
      chipClass: "chip-secondary",
    },
    {
      key: "caching",
      label: "Prompt Caching",
      amount: leverTotals.caching,
      percentOfSavings: (leverTotals.caching / denom) * 100,
      colorVar: "var(--chart-3)",
      chipClass: "chip-success",
    },
    {
      key: "batch",
      label: "Batch API",
      amount: leverTotals.batch,
      percentOfSavings: (leverTotals.batch / denom) * 100,
      colorVar: "var(--chart-4)",
      chipClass: "chip-warning",
    },
    {
      key: "committedCapacity",
      label: "Committed (20%)",
      amount: leverTotals.committedCapacity,
      percentOfSavings: (leverTotals.committedCapacity / denom) * 100,
      colorVar: "var(--chart-5)",
      chipClass: "chip-info",
    },
  ];

  return items.sort((a, b) => b.amount - a.amount);
}
