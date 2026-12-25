import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ResultsView } from "@/components/results/ResultsView";
import { getPublicReportById } from "@/lib/server/reports-repo";

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    return {
      title: "Report Not Found — TokenTrim",
    };
  }

  const annual = formatUsd(report.analysisResult.totalAnnualSavings);
  const current = formatUsd(report.analysisResult.totalCurrentMonthly);
  const optimised = formatUsd(report.analysisResult.totalOptimisedMonthly);
  const title = `${annual}/yr LLM Savings Audit — TokenTrim by Meterline`;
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
        <Card className="border-primary/40 bg-accent/25">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">Want to see what your own stack can save?</h2>
              <p className="text-sm text-muted-foreground">
                Describe your LLM workload in 30 seconds—no login required.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Run your own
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
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Shared Audit</Badge>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Email &amp; company stripped
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            TokenTrim LLM Cost Breakdown
          </h1>
        </div>

        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Run your own audit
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
  );
}
