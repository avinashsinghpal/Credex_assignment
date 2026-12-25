import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkloadCalculator } from "@/components/calculator/WorkloadCalculator";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14">
      <section className="mb-10 max-w-3xl space-y-3">
        <div className="flex items-center gap-2.5">
          <Badge variant="secondary">Free LLM Cost Audit</Badge>
          <span className="text-xs text-muted-foreground">No login required</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
          Cut your LLM API bill without guessing
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          Describe your workload in plain English or enter it manually. Get an instant,
          deterministic breakdown of model downgrades, routing, caching, batch, and committed
          capacity savings.
        </p>
      </section>

      <Suspense fallback={<Skeleton className="h-56 w-full rounded-xl" />}>
        <WorkloadCalculator />
      </Suspense>
    </main>
  );
}
