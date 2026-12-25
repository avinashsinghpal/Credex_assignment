"use client";

import dynamic from "next/dynamic";
import { ArrowRight, Bell, CheckCircle2, ChevronDown, Sparkles, TrendingDown } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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

const LeverSavingsChart = dynamic(
  () => import("./LeverSavingsChart").then((m) => m.LeverSavingsChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[260px] w-full rounded-lg" />,
  }
);

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function ResultsView({
  result,
  footerSlot,
  onLowSavingsNotifyClick,
}: {
  result: WorkloadAnalysisResult;
  footerSlot?: React.ReactNode;
  onLowSavingsNotifyClick?: () => void;
}) {
  const reductionPct =
    result.totalCurrentMonthly > 0
      ? Math.round((result.totalMonthlySavings / result.totalCurrentMonthly) * 100)
      : 0;

  return (
    <section
      id="results-section"
      aria-label="Cost optimization results"
      aria-live="polite"
      className="space-y-6 pt-4"
    >
      {/* Headline KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current monthly spend</CardDescription>
            <CardTitle className="font-mono text-3xl tabular-nums">
              {formatUsd(result.totalCurrentMonthly)}
              <span className="text-sm font-normal text-muted-foreground">/mo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            List-price baseline across {result.lines.length} workload{" "}
            {result.lines.length === 1 ? "line" : "lines"}
          </CardContent>
        </Card>

        <Card className="border-primary/40">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardDescription>Optimised monthly spend</CardDescription>
              {reductionPct > 0 && (
                <Badge className="font-mono tabular-nums">-{reductionPct}%</Badge>
              )}
            </div>
            <CardTitle className="font-mono text-3xl text-primary tabular-nums">
              {formatUsd(result.totalOptimisedMonthly)}
              <span className="text-sm font-normal text-muted-foreground">/mo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            After model, routing, cache, batch &amp; 20% committed discount
          </CardContent>
        </Card>

        <Card className="bg-accent/35">
          <CardHeader className="pb-2">
            <CardDescription>Projected annual savings</CardDescription>
            <CardTitle className="flex items-center gap-2 font-mono text-3xl text-primary tabular-nums">
              <TrendingDown className="h-6 w-6 shrink-0" aria-hidden="true" />
              {formatUsd(result.totalAnnualSavings)}
              <span className="text-sm font-normal text-muted-foreground">/yr</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {formatUsd(result.totalMonthlySavings)} saved every month
          </CardContent>
        </Card>
      </div>

      {/* Honesty State (< $50/month) */}
      {result.isLowSavings && (
        <Alert>
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <AlertTitle>Your stack is already lean</AlertTitle>
          <AlertDescription className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <span>
              Your estimated savings are under $50/month ({formatUsd(result.totalMonthlySavings)}
              /mo). We won&apos;t invent savings where none exist—migration overhead likely
              outweighs the gain right now.
            </span>
            {onLowSavingsNotifyClick && (
              <Button type="button" variant="outline" size="sm" onClick={onLowSavingsNotifyClick}>
                <Bell className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Tell me when prices drop for my stack
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* High-Savings Meterline CTA (> $1,000/month) */}
      {result.showMeterlineCta && (
        <Card className="border-primary/50 bg-gradient-to-r from-primary/10 via-accent/30 to-background">
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge>Meterline Committed Capacity</Badge>
                <span className="font-mono text-xs text-primary tabular-nums">
                  {formatUsd(result.totalAnnualSavings)}/yr opportunity
                </span>
              </div>
              <h3 className="text-lg font-semibold">
                Capture these savings automatically with Meterline
              </h3>
              <p className="max-w-2xl text-sm text-muted-foreground">
                Your workload qualifies for Meterline&apos;s 20% committed-use API capacity plus our
                zero-code routing gateway that sends easy requests to small models automatically.
              </p>
            </div>
            <a
              href="#save-report"
              className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
              Save report &amp; book call
            </a>
          </CardContent>
        </Card>
      )}

      {/* Lever Contribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Savings by optimization lever</CardTitle>
          <CardDescription>
            Applied sequentially so no two levers double-count the same token spend.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LeverSavingsChart leverTotals={result.leverTotals} />
        </CardContent>
      </Card>

      {/* Per-Line Breakdown & Top-3 Model Options */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Per-workload breakdown</h3>
        {result.lines.map((line) => (
          <Card key={line.id}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{line.label}</CardTitle>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-mono text-muted-foreground">
                      {line.currentModelName} ({formatUsd(line.currentMonthlyCost)}/mo)
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    <span className="font-mono font-medium text-primary">
                      {line.recommendedModelName}
                      {line.routedSmallModelName
                        ? ` + ${Math.round(line.routedShare * 100)}% ${line.routedSmallModelName}`
                        : ""}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-semibold text-primary tabular-nums">
                    -{formatUsd(line.totalMonthlySavings)}/mo
                  </div>
                  <div className="font-mono text-xs text-muted-foreground tabular-nums">
                    Optimised: {formatUsd(line.optimisedMonthlyCost)}/mo
                  </div>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{line.reason}</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Top 3 Eligible Models</TableHead>
                      <TableHead>Tier</TableHead>
                      <TableHead className="text-right">Input / Output (1M)</TableHead>
                      <TableHead className="text-right">Est. List Cost</TableHead>
                      <TableHead>Trade-off</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {line.topThreeOptions.map((opt) => (
                      <TableRow key={opt.modelId}>
                        <TableCell className="font-medium">
                          {opt.displayName}
                          <div className="text-xs text-muted-foreground">{opt.providerName}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={opt.tier === 1 ? "default" : "secondary"}>
                            Tier {opt.tier}
                          </Badge>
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
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Expandable Methodology & Assumptions */}
      <details className="group rounded-lg border border-border bg-card p-4 text-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
          <span>How we calculated this (methodology &amp; assumptions)</span>
          <ChevronDown
            className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="mt-3 space-y-2 text-muted-foreground">
          <p>
            Levers are applied in a strict 6-step order so savings never double-count:{" "}
            <strong>1. Current list cost</strong> &rarr; <strong>2. Model downgrade</strong> (cheapest
            model meeting your quality tier) &rarr; <strong>3. Smart routing</strong> &rarr;{" "}
            <strong>4. Prompt caching</strong> (on the final chosen model(s) only, never on a
            replaced model) &rarr; <strong>5. Batch API</strong> (on remaining batch-eligible
            traffic) &rarr; <strong>6. Committed capacity</strong>.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Committed capacity discount:</strong> Flat{" "}
              {Math.round(result.assumptions.committedCapacityDiscount * 100)}% off remaining spend
              via Meterline committed-use contracts.
            </li>
            <li>
              <strong>Prompt caching hit rate:</strong>{" "}
              {Math.round(result.assumptions.cacheHitRate * 100)}% steady-state cache hit rate on
              your repeated prefix share (5% billed at cache write/miss rates).
            </li>
            <li>
              <strong>Routing split:</strong> Disabled when &ldquo;Must stay frontier&rdquo; is
              selected; otherwise routes{" "}
              {Math.round(result.assumptions.routingEasyShareByTask.chat * 100)}% of chat/RAG/summary,{" "}
              {Math.round(
                result.assumptions.routingEasyShareByTask.classification_extraction * 100
              )}
              % of classification, and{" "}
              {Math.round(result.assumptions.routingEasyShareByTask.code_generation * 100)}% of
              code/agentic requests to the cheapest Tier 3 model.
            </li>
          </ul>
        </div>
      </details>

      {footerSlot}
    </section>
  );
}
