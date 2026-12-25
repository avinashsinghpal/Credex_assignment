import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, Lock } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LandingFooter } from "@/components/layout/LandingFooter";
import { LandingHeader } from "@/components/layout/LandingHeader";
import { RecentReportsSection } from "@/components/landing/RecentReportsSection";
import { RevealCard } from "@/components/landing/RevealCard";
import { analyzeWorkload } from "@/engine";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Describe your workload",
    body: "Paste a plain-English summary or enter your models, request volumes, and token counts manually. Review every inferred value before any math runs.",
  },
  {
    step: "02",
    title: "See your savings",
    body: "Our pure TypeScript engine calculates model downgrades, routing, prompt caching, batch pricing, and Meterline committed capacity without double-counting.",
  },
  {
    step: "03",
    title: "Share or save the report",
    body: "Email yourself the audit and get a public URL with a dynamic Open Graph card—with your email and company name completely stripped.",
  },
];

const SAVINGS_LEVERS = [
  {
    title: "Model downgrade",
    body: "Move tasks like classification, support chat, or summaries to the cheapest verified model that still meets your quality bar.",
  },
  {
    title: "Smart routing",
    body: "Send routine turns (e.g., 15–40% of easy requests depending on task) to a Tier 3 small model while keeping complex prompts on your primary model.",
  },
  {
    title: "Prompt caching",
    body: "Apply each provider's real cache read/write rates to your repeated system prompt—counted strictly on the final chosen model(s).",
  },
  {
    title: "Batch API pricing",
    body: "Apply up to 50% async Batch API discounts on nightly or 24-hour-tolerant traffic that remains after caching.",
  },
  {
    title: "Committed capacity",
    body: "Assume a flat 20% discount off remaining list spend via Meterline committed-use capacity, stated plainly in every breakdown.",
  },
  {
    title: "What we won't do: invent savings",
    body: "If your savings are under $50/month or your stack is already lean, we tell you honestly and offer price-drop alerts instead.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Is my data stored?",
    a: "Your workload inputs stay in your browser's localStorage until you choose to save a report. If you save a report, we store the sanitized workload breakdown in our public reports table and your email/company separately in a private leads table. Email and company name are never shown on public URLs.",
  },
  {
    q: "How accurate is this?",
    a: "Every price is pulled directly from each provider's official pricing page (documented in PRICING_SOURCES.md) and every recommendation runs through deterministic TypeScript math—no LLM touches the numbers. Real-world savings depend on your actual cache hit rate and routing split, which are listed transparently.",
  },
  {
    q: "Do I need to connect my OpenAI or Anthropic API key?",
    a: "No. TokenTrim never asks for your production API keys or prompt logs. You can describe your workload in plain English or enter estimates manually.",
  },
  {
    q: "What if my setup is already efficient?",
    a: "We won't invent savings. If your estimated savings are under $50/month, TokenTrim tells you honestly that migration isn't worth the effort and lets you opt into price-drop alerts for your stack.",
  },
  {
    q: "Why does Meterline offer this for free?",
    a: "Teams with $1,000+/month in recoverable LLM spend are the exact teams who benefit from Meterline's 20% committed-use capacity and automated routing gateway. If the free audit helps you, you can book a call; if not, keep the breakdown with zero obligation.",
  },
];

function getExamplePreview() {
  return analyzeWorkload([
    {
      id: "example-1",
      label: "Support Bot (Example)",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 40_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 450,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.65,
      batchEligibleShare: 0,
    },
    {
      id: "example-2",
      label: "Nightly Ticket Tagging (Example)",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 200_000,
      avgInputTokens: 800,
      avgOutputTokens: 60,
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0.4,
      batchEligibleShare: 1,
    },
  ]);
}

function fmtUsd(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function LandingPage() {
  const example = getExamplePreview();
  const reductionPct = Math.round(
    (example.totalMonthlySavings / example.totalCurrentMonthly) * 100
  );

  return (
    <div className="landing-theme min-h-screen bg-[#0a0a0a] text-white">
      <LandingHeader />

      <main id="main-content">
        {/* 1. Hero */}
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-24 pb-20">
          <div
            aria-hidden="true"
            className="landing-hero-glow landing-glow-animate pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto max-w-5xl text-center">
            <p className="mb-6 inline-flex items-center rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-neutral-300">
              Meterline · Deterministic LLM Cost Optimizer
            </p>
            <h1 className="mx-auto max-w-4xl text-balance text-5xl font-bold tracking-tight text-white md:text-7xl lg:text-8xl">
              Cut your LLM API bill without guessing
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-neutral-300 md:text-xl">
              Describe your workload in plain English or enter it manually. Get an instant,
              deterministic breakdown of model, caching, batch, and routing savings.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/analyze"
                className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-lg font-bold text-black transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:hover:scale-100"
              >
                Analyze my LLM bill
              </Link>
              <a
                href="#example"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-4 text-base font-medium text-white transition-colors hover:border-white/40 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                See an example report
              </a>
            </div>
          </div>
        </section>

        {/* 2. How it works */}
        <section id="how-it-works" className="bg-[#111111] py-20 md:py-32">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
                How it works
              </h2>
              <p className="mt-4 text-lg text-neutral-400">
                From plain-English stack summary to a defensible, shareable savings audit in under
                a minute.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <RevealCard key={item.step}>
                  <div className="group flex h-full flex-col justify-between rounded-lg border border-white/10 bg-[#1a1a1a] p-8">
                    <div>
                      <span className="font-mono text-sm font-semibold text-[#46CAEB]">
                        STEP {item.step}
                      </span>
                      <h3 className="mt-3 text-2xl font-bold text-white">{item.title}</h3>
                      <p className="mt-3 text-neutral-400">{item.body}</p>
                    </div>
                    <Link
                      href="/analyze"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-neutral-300"
                    >
                      Learn more
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </RevealCard>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Savings levers */}
        <section id="levers" className="bg-[#0a0a0a] py-20 md:py-32">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
                Six levers, zero double-counting
              </h2>
              <p className="mt-4 text-lg text-neutral-400">
                Each lever runs in a fixed sequential order so caching savings are never claimed on
                a model you already replaced.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {SAVINGS_LEVERS.map((lever) => (
                <RevealCard key={lever.title}>
                  <div className="group flex h-full flex-col justify-between rounded-lg border border-white/10 bg-[#1a1a1a] p-8">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{lever.title}</h3>
                      <p className="mt-3 text-neutral-400">{lever.body}</p>
                    </div>
                    <Link
                      href="/analyze"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-neutral-300"
                    >
                      Learn more
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </RevealCard>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Example report preview */}
        <section id="example" className="bg-[#111111] py-20 md:py-32">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[#46CAEB]">
                Example Report Preview
              </span>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-white md:text-5xl">
                What a real audit looks like
              </h2>
              <p className="mt-4 text-lg text-neutral-400">
                Example workload: 40k support chats/month + 200k nightly ticket-tagging jobs
                running on a flagship frontier model.
              </p>
            </div>

            <div className="mt-12 rounded-xl border border-white/10 bg-[#1a1a1a] p-6 md:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <span className="text-sm font-semibold text-neutral-300">
                  Example Output (Static Demo Data)
                </span>
                <span className="rounded-full bg-[#00A1FF]/15 px-3 py-1 font-mono text-xs font-semibold text-[#66c7ff]">
                  -{reductionPct}% monthly spend
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-lg border border-white/10 bg-[#111111] p-6">
                  <p className="text-sm text-neutral-400">Current monthly spend</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                    {fmtUsd(example.totalCurrentMonthly)}/mo
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#111111] p-6">
                  <p className="text-sm text-neutral-400">Optimised monthly spend</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#16CDC7] tabular-nums">
                    {fmtUsd(example.totalOptimisedMonthly)}/mo
                  </p>
                </div>
                <div className="rounded-lg border border-[#00A1FF]/40 bg-[#00A1FF]/10 p-6">
                  <p className="text-sm text-neutral-300">Projected annual savings</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#66c7ff] tabular-nums">
                    {fmtUsd(example.totalAnnualSavings)}/yr
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <p className="text-sm text-neutral-400">
                  Includes per-line model recommendations, top-3 comparison table, and a shareable{" "}
                  <code className="text-neutral-200">/r/[id]</code> link.
                </p>
                <Link
                  href="/analyze"
                  className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition-transform hover:scale-105 motion-reduce:hover:scale-100"
                >
                  Run your own numbers
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Trust block */}
        <section className="bg-[#0a0a0a] py-20 md:py-32">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
                Built for engineers who check the math
              </h2>
              <p className="mt-4 text-lg text-neutral-400">
                Transparent pricing sources, deterministic TypeScript calculations, and honest data
                handling.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-[#1a1a1a] p-8">
                <FileCheck2 className="h-6 w-6 text-[#00A1FF]" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold text-white">Official-source prices</h3>
                <p className="mt-2 text-sm text-neutral-400">
                  Every token rate across 6 providers is verified against official pricing pages and
                  dated in{" "}
                  <a
                    href="https://github.com/avinashsinghpal/Credex_assignment/blob/main/PRICING_SOURCES.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white underline underline-offset-4 hover:text-neutral-300"
                  >
                    PRICING_SOURCES.md
                  </a>
                  .
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#1a1a1a] p-8">
                <CheckCircle2 className="h-6 w-6 text-[#00CEB6]" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold text-white">Deterministic math</h3>
                <p className="mt-2 text-sm text-neutral-400">
                  An LLM is used only to parse optional plain-English descriptions. All pricing and
                  lever calculations run in pure, unit-tested TypeScript.
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#1a1a1a] p-8">
                <Lock className="h-6 w-6 text-[#FFB900]" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold text-white">No login, PII isolated</h3>
                <p className="mt-2 text-sm text-neutral-400">
                  Form state lives in your browser. If you save a report, email and company are
                  stored in a private table and stripped from public{" "}
                  <code className="text-neutral-200">/r/[id]</code> pages.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ */}
        <section id="faq" className="bg-[#111111] py-20 md:py-32">
          <div className="mx-auto max-w-3xl px-6">
            <div className="text-center">
              <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
                Frequently asked questions
              </h2>
              <p className="mt-4 text-lg text-neutral-400">
                Straight answers on accuracy, privacy, and how Meterline fits in.
              </p>
            </div>

            <Accordion className="mt-12 space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <AccordionItem
                  key={item.q}
                  value={`faq-${idx}`}
                  className="rounded-lg border border-white/10 bg-[#1a1a1a] px-6"
                >
                  <AccordionTrigger className="py-5 text-left text-base font-semibold text-white hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-neutral-300">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* 8. Recent reports (only rendered if device history has entries) */}
        <RecentReportsSection />
      </main>

      {/* 7. Final CTA footer */}
      <LandingFooter />
    </div>
  );
}
