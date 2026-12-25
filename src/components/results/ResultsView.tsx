"use client";

import dynamic from "next/dynamic";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  DollarSign,
  Info,
  PiggyBank,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WorkloadAnalysisResult } from "@/engine";
import {
  formatUsd,
  getRankedLeverSplit,
  getSavingsReductionPercent,
  getVerdictTier,
} from "@/lib/results-helpers";

const LeverSavingsChart = dynamic(
  () => import("./LeverSavingsChart").then((m) => m.LeverSavingsChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[296px] w-full rounded-xl" />,
  }
);

export function ResultsView({
  result,
  footerSlot,
  onLowSavingsNotifyClick,
}: {
  result: WorkloadAnalysisResult;
  footerSlot?: React.ReactNode;
  onLowSavingsNotifyClick?: () => void;
}) {
  const reductionPct = getSavingsReductionPercent(
    result.totalCurrentMonthly,
    result.totalMonthlySavings
  );
  const verdict = getVerdictTier(result.totalMonthlySavings);
  const rankedLevers = getRankedLeverSplit(result.leverTotals, result.totalMonthlySavings);
  const primaryLine = result.lines[0];

  return (
    <section
      id="results-section"
      aria-label="Cost optimization results"
      aria-live="polite"
      className="space-y-6 pt-2"
    >
      {/* 1200x630-friendly Top Section: Row 1 KPIs + Row 2 Verdict */}
      <div className="space-y-6">
        {/* Row 1: Three KPI Cards (12-col grid) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <Card className="rounded-xl border shadow-sm md:col-span-4">
            <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
              <div>
                <CardDescription>Current monthly spend</CardDescription>
                <CardTitle className="mt-1 font-mono text-3xl font-bold tabular-nums">
                  {formatUsd(result.totalCurrentMonthly)}
                  <span className="text-sm font-normal text-muted-foreground">/mo</span>
                </CardTitle>
              </div>
              <span
                className="chip-info flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                aria-hidden="true"
              >
                <DollarSign className="h-5 w-5" />
              </span>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              List-price baseline across {result.lines.length} workload{" "}
              {result.lines.length === 1 ? "line" : "lines"}
            </CardContent>
          </Card>

          <Card className="rounded-xl border shadow-sm md:col-span-4">
            <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardDescription>Optimised monthly spend</CardDescription>
                  {reductionPct > 0 && (
                    <span className="chip-success rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
                      -{reductionPct}%
                    </span>
                  )}
                </div>
                <CardTitle className="mt-1 font-mono text-3xl font-bold tabular-nums">
                  {formatUsd(result.totalOptimisedMonthly)}
                  <span className="text-sm font-normal text-muted-foreground">/mo</span>
                </CardTitle>
              </div>
              <span
                className="chip-secondary flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                aria-hidden="true"
              >
                <TrendingDown className="h-5 w-5" />
              </span>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              After downgrade, routing, cache, batch &amp; 20% committed discount
            </CardContent>
          </Card>

          <Card
            className="rounded-xl border border-primary/30 shadow-sm md:col-span-4"
            style={{
              backgroundColor: "color-mix(in oklab, var(--ds-primary) 8%, var(--card))",
            }}
          >
            <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardDescription className="font-medium text-foreground/80">
                    Annual savings
                  </CardDescription>
                  {reductionPct > 0 && (
                    <span className="chip-primary rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
                      {reductionPct}% reduced
                    </span>
                  )}
                </div>
                <CardTitle className="mt-1 font-mono text-3xl font-bold tabular-nums">
                  {formatUsd(result.totalAnnualSavings)}
                  <span className="text-sm font-normal text-muted-foreground">/yr</span>
                </CardTitle>
              </div>
              <span
                className="chip-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                aria-hidden="true"
              >
                <PiggyBank className="h-5 w-5" />
              </span>
            </CardHeader>
            <CardContent className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatUsd(result.totalMonthlySavings)} saved every month
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Full-width Verdict Banner */}
        <Card
          className={
            verdict.kind === "high"
              ? "rounded-xl border border-primary/40 shadow-sm"
              : "rounded-xl border shadow-sm"
          }
          style={
            verdict.kind === "high"
              ? { backgroundColor: "color-mix(in oklab, var(--ds-primary) 7%, var(--card))" }
              : undefined
          }
        >
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    verdict.kind === "high"
                      ? "chip-primary rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      : verdict.kind === "moderate"
                        ? "chip-info rounded-full px-2.5 py-0.5 text-xs font-semibold"
                        : "chip-success rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  }
                >
                  {verdict.badge}
                </span>
              </div>
              <h2 className="text-lg font-semibold">{verdict.headline}</h2>
              <p className="max-w-3xl text-sm text-muted-foreground">{verdict.body}</p>
            </div>

            {verdict.kind === "high" && (
              <a
                href="#save-report"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
                {verdict.ctaLabel}
              </a>
            )}

            {verdict.kind === "low" && onLowSavingsNotifyClick && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={onLowSavingsNotifyClick}
              >
                <Bell className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                {verdict.ctaLabel}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

        {/* Row 3: 8-col Lever Chart + 4-col Ranked Savings Split (MaterialM EarningReports anatomy) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border shadow-[0px_1px_4px_0px_rgba(133,146,173,0.2)] dark:shadow-none lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Savings by optimization lever</CardTitle>
            <CardDescription>
              Sequential attribution ensures zero double-counting across levers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LeverSavingsChart leverTotals={result.leverTotals} />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-[0px_1px_4px_0px_rgba(133,146,173,0.2)] dark:shadow-none lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Savings split</CardTitle>
            <CardDescription>Ranked contribution to monthly savings.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border pt-0">
            {rankedLevers.map((item) => (
              <div key={item.key} className="space-y-2 py-3.5 first:pt-2 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground">{item.label}</span>
                  <span className={`${item.chipClass} rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums`}>
                    {formatUsd(item.amount)} · {Math.round(item.percentOfSavings)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                    style={{
                      width: `${Math.min(100, Math.max(0, item.percentOfSavings))}%`,
                      backgroundColor: item.colorVar,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Full-width Per-Line Breakdown */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Per-line breakdown</h2>
        <div className="space-y-4">
          {result.lines.map((line) => (
            <Card key={line.id} className="rounded-xl border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base font-semibold">{line.label}</CardTitle>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-mono text-muted-foreground">
                        {line.currentModelName} ({formatUsd(line.currentMonthlyCost)}/mo)
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      <span className="chip-primary rounded-md px-2 py-0.5 font-mono text-xs font-semibold">
                        {line.recommendedModelName}
                        {line.routedSmallModelName
                          ? ` + ${Math.round(line.routedShare * 100)}% ${line.routedSmallModelName}`
                          : ""}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-lg font-bold tabular-nums">
                      -{formatUsd(line.totalMonthlySavings)}/mo
                    </div>
                    <div className="font-mono text-xs text-muted-foreground tabular-nums">
                      Optimised: {formatUsd(line.optimisedMonthlyCost)}/mo
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <p className="text-sm text-muted-foreground">{line.reason}</p>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="chip-primary rounded-full px-2.5 py-0.5 font-mono tabular-nums">
                    Downgrade: {formatUsd(line.leverSavings.downgrade)}
                  </span>
                  <span className="chip-secondary rounded-full px-2.5 py-0.5 font-mono tabular-nums">
                    Routing: {formatUsd(line.leverSavings.routing)}
                  </span>
                  <span className="chip-success rounded-full px-2.5 py-0.5 font-mono tabular-nums">
                    Caching: {formatUsd(line.leverSavings.caching)}
                  </span>
                  <span className="chip-warning rounded-full px-2.5 py-0.5 font-mono tabular-nums">
                    Batch: {formatUsd(line.leverSavings.batch)}
                  </span>
                  <span className="chip-info rounded-full px-2.5 py-0.5 font-mono tabular-nums">
                    Committed: {formatUsd(line.leverSavings.committedCapacity)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Row 5: 8-col Top-3 Model Comparison Table + 4-col How We Calculated This */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-xl border shadow-sm lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Top 3 eligible models{primaryLine ? ` (${primaryLine.label})` : ""}
            </CardTitle>
            <CardDescription>
              Ranked by monthly list cost for models meeting your quality requirement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {result.lines.map((line, idx) => (
              <div key={line.id} className={idx > 0 ? "mt-6 border-t border-border pt-6" : ""}>
                {result.lines.length > 1 && (
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">{line.label}</p>
                )}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Model</TableHead>
                        <TableHead>Quality Tier</TableHead>
                        <TableHead className="text-right">$/1M (In / Out)</TableHead>
                        <TableHead className="text-right">Est. List Cost</TableHead>
                        <TableHead>Trade-off</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {line.topThreeOptions.map((opt) => {
                        const isRecommended = opt.modelId === line.recommendedModelId;
                        return (
                          <TableRow
                            key={opt.modelId}
                            className={isRecommended ? "bg-accent/40" : undefined}
                          >
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <span>{opt.displayName}</span>
                                {isRecommended && (
                                  <span className="chip-success inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    Recommended
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {opt.providerName}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span
                                className={
                                  opt.tier === 1
                                    ? "chip-primary rounded-full px-2.5 py-0.5 text-xs font-semibold"
                                    : opt.tier === 2
                                      ? "chip-info rounded-full px-2.5 py-0.5 text-xs font-semibold"
                                      : "chip-secondary rounded-full px-2.5 py-0.5 text-xs font-semibold"
                                }
                              >
                                Tier {opt.tier}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs tabular-nums">
                              ${opt.inputPricePer1M.toFixed(2)} / ${opt.outputPricePer1M.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-mono tabular-nums">
                              {formatUsd(opt.monthlyListCost)}/mo
                            </TableCell>
                            <TableCell className="max-w-xs text-xs text-muted-foreground">
                              {opt.tradeOff}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-xl border shadow-sm lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Info className="h-4 w-4 text-primary" aria-hidden="true" />
              How we calculated this
            </CardTitle>
            <CardDescription>Fixed lever order &amp; explicit assumptions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs leading-relaxed text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground">1. Fixed 6-step order</p>
              <p className="mt-1">
                Current list cost &rarr; Model downgrade &rarr; Smart routing &rarr; Prompt caching
                (final model only) &rarr; Batch API &rarr; Committed capacity.
              </p>
            </div>
            <div>
              <p className="font-semibold text-foreground">2. Routing split assumption</p>
              <p className="mt-1">
                Disabled when &ldquo;Must stay frontier&rdquo; is chosen. Otherwise routes{" "}
                {Math.round(result.assumptions.routingEasyShareByTask.chat * 100)}% of
                chat/RAG/summary,{" "}
                {Math.round(
                  result.assumptions.routingEasyShareByTask.classification_extraction * 100
                )}
                % of classification, and{" "}
                {Math.round(result.assumptions.routingEasyShareByTask.code_generation * 100)}% of
                code/agentic traffic to Tier 3.
              </p>
            </div>
            <div>
              <p className="font-semibold text-foreground">3. Caching &amp; committed capacity</p>
              <p className="mt-1">
                Assumes a {Math.round(result.assumptions.cacheHitRate * 100)}% steady-state cache
                hit rate on repeated prefixes, and a flat{" "}
                {Math.round(result.assumptions.committedCapacityDiscount * 100)}% Meterline
                committed-capacity discount on remaining spend.
              </p>
            </div>
            <div className="border-t border-border pt-3">
              <a
                href="https://github.com/avinashsinghpal/Credex_assignment/blob/main/PRICING_SOURCES.md"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-foreground underline underline-offset-4 hover:opacity-80"
              >
                View verified pricing sources &rarr;
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 6: Actions Card (Save/Share or Run Your Own) */}
      {footerSlot}
    </section>
  );
}
