"use client";

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { LeverSavings } from "@/engine";

const chartConfig = {
  savings: {
    label: "Monthly Savings ($)",
  },
  downgrade: {
    label: "Model Downgrade",
    color: "var(--chart-1)",
  },
  routing: {
    label: "Smart Routing",
    color: "var(--chart-2)",
  },
  caching: {
    label: "Prompt Caching",
    color: "var(--chart-3)",
  },
  batch: {
    label: "Batch API",
    color: "var(--chart-4)",
  },
  committed: {
    label: "Committed (20%)",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

export function LeverSavingsChart({ leverTotals }: { leverTotals: LeverSavings }) {
  const data = [
    { lever: "Downgrade", savings: Number(leverTotals.downgrade.toFixed(2)), fill: "var(--chart-1)" },
    { lever: "Routing", savings: Number(leverTotals.routing.toFixed(2)), fill: "var(--chart-2)" },
    { lever: "Caching", savings: Number(leverTotals.caching.toFixed(2)), fill: "var(--chart-3)" },
    { lever: "Batch", savings: Number(leverTotals.batch.toFixed(2)), fill: "var(--chart-4)" },
    {
      lever: "Committed",
      savings: Number(leverTotals.committedCapacity.toFixed(2)),
      fill: "var(--chart-5)",
    },
  ];

  return (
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
          content={<ChartTooltipContent formatter={(val) => `$${Number(val).toFixed(2)}/mo`} />}
        />
        <Bar dataKey="savings" radius={[6, 6, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.lever} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
