"use client";

import { useSyncExternalStore } from "react";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { LeverSavings } from "@/engine";
import { formatUsd } from "@/lib/results-helpers";

const chartConfig = {
  savings: {
    label: "Monthly Savings ($)",
  },
  downgrade: {
    label: "Downgrade",
    color: "var(--chart-1)",
  },
  routing: {
    label: "Routing",
    color: "var(--chart-2)",
  },
  caching: {
    label: "Caching",
    color: "var(--chart-3)",
  },
  batch: {
    label: "Batch",
    color: "var(--chart-4)",
  },
  committed: {
    label: "Committed (20%)",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

const SERIES = [
  { key: "downgrade", label: "Downgrade", color: "var(--chart-1)" },
  { key: "routing", label: "Routing", color: "var(--chart-2)" },
  { key: "caching", label: "Caching", color: "var(--chart-3)" },
  { key: "batch", label: "Batch", color: "var(--chart-4)" },
  { key: "committedCapacity", label: "Committed (20%)", color: "var(--chart-5)" },
] as const;

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export function LeverSavingsChart({ leverTotals }: { leverTotals: LeverSavings }) {
  const reducedMotion = usePrefersReducedMotion();

  const data = SERIES.map((s) => ({
    lever: s.label,
    savings: Number(leverTotals[s.key].toFixed(2)),
    fill: s.color,
  }));

  return (
    <div className="space-y-4">
      <ChartContainer config={chartConfig} className="h-[260px] w-full">
        <BarChart data={data} margin={{ top: 12, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="lever" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.35 }}
            content={<ChartTooltipContent formatter={(val) => `${formatUsd(Number(val))}/mo`} />}
          />
          <Bar dataKey="savings" radius={[6, 6, 0, 0]} isAnimationActive={!reducedMotion}>
            {data.map((entry) => (
              <Cell key={entry.lever} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>

      {/* Accessible labeled legend */}
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        {data.map((item) => (
          <li key={item.lever} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.fill }}
              aria-hidden="true"
            />
            <span>
              {item.lever}: <strong className="font-mono text-foreground">{formatUsd(item.savings)}</strong>
            </span>
          </li>
        ))}
      </ul>

      {/* Screen-reader table alternative */}
      <table className="sr-only">
        <caption>Monthly savings contribution by optimization lever</caption>
        <thead>
          <tr>
            <th>Lever</th>
            <th>Monthly Savings</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.lever}>
              <td>{item.lever}</td>
              <td>{formatUsd(item.savings)}/mo</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
