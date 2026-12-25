import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-16">
      <div className="mb-6 flex items-center gap-3">
        <Badge variant="secondary">Meterline</Badge>
        <span className="text-sm text-muted-foreground">Phase 0 Scaffold</span>
      </div>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">TokenTrim</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        Deterministic LLM workload cost analyzer and optimizer. Describe your API usage in plain
        English or enter your workload manually to uncover model, caching, batch, and routing
        savings.
      </p>
      <Card className="mt-10">
        <CardHeader>
          <CardTitle>Infrastructure Ready</CardTitle>
          <CardDescription>
            Next.js App Router, strict TypeScript, Tailwind CSS, shadcn/ui, Vitest, and CI are
            configured.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Next up: Phase 1 (verified provider pricing &amp; benchmark-backed model tiers).
        </CardContent>
      </Card>
    </main>
  );
}
