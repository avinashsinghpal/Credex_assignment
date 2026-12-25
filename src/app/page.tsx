import { Badge } from "@/components/ui/badge";
import { WorkloadIntake } from "@/components/intake/WorkloadIntake";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-12">
      <div className="mb-4 flex items-center gap-3">
        <Badge variant="secondary">Meterline</Badge>
        <span className="text-sm text-muted-foreground">TokenTrim LLM Cost Optimizer</span>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Cut your LLM API bill without guessing
      </h1>
      <p className="mt-3 mb-8 max-w-2xl text-base text-muted-foreground">
        Describe your workload in plain English or enter it manually. Every recommendation is
        computed deterministically from verified provider pricing.
      </p>
      <WorkloadIntake />
    </main>
  );
}
