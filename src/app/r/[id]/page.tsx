import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { ResultsView } from "@/components/results/ResultsView";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatUsd } from "@/lib/results-helpers";
import { getPublicReportById } from "@/lib/server/reports-repo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    return {
      title: "Report Not Found",
    };
  }

  const annual = formatUsd(report.analysisResult.totalAnnualSavings);
  const current = formatUsd(report.analysisResult.totalCurrentMonthly);
  const optimised = formatUsd(report.analysisResult.totalOptimisedMonthly);
  const title = `${annual}/yr LLM Savings Audit`;
  const description = `Optimising ${current}/mo down to ${optimised}/mo across ${report.analysisResult.lines.length} workload(s). Deterministic breakdown of model downgrades, routing, caching, and batching.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function SharedReportContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    notFound();
  }

  return (
    <ResultsView
      result={report.analysisResult}
      footerSlot={
        <Card className="rounded-xl border border-primary/30 shadow-sm">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Want to see what your own stack can save?</h2>
              <p className="text-sm text-muted-foreground">
                Describe your LLM workload in 30 seconds—no login or API keys required.
              </p>
            </div>
            <Link
              href="/analyze"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Run your own analysis
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      }
    />
  );
}

export default function SharedReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <DashboardHeader showNewAudit />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip-info rounded-full px-2.5 py-0.5 text-xs font-semibold">
                Shared Audit
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Read-only · Email &amp; company stripped
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              TokenTrim LLM Cost Breakdown
            </h1>
          </div>

          <Link
            href="/analyze"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Run your own analysis
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          }
        >
          <SharedReportContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
