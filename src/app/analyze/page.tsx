import { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { WorkloadCalculator } from "@/components/calculator/WorkloadCalculator";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Analyze Your LLM Workload",
  description:
    "Describe your LLM workload in plain English or enter it manually to calculate deterministic savings across 6 providers.",
};

export default function AnalyzePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <DashboardHeader />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10"
      >
        <section className="mb-8 max-w-3xl space-y-2">
          <span className="chip-primary inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold">
            Free Deterministic Audit · No Login
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Analyze your LLM workload
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Paste a plain-English description or fill in your workload lines below. All cost math
            runs deterministically against verified provider pricing.
          </p>
        </section>

        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-56 w-full rounded-xl" />
              <Skeleton className="h-72 w-full rounded-xl" />
            </div>
          }
        >
          <WorkloadCalculator />
        </Suspense>
      </main>
    </div>
  );
}
