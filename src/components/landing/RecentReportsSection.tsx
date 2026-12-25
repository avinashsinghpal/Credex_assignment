"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import { getRecentReports } from "@/lib/recent-reports";

const EMPTY_LIST: ReturnType<typeof getRecentReports> = [];
let cachedRaw: string | null = null;
let cachedParsed = EMPTY_LIST;

function getSnapshot() {
  if (typeof window === "undefined") return EMPTY_LIST;
  const raw = window.localStorage.getItem("tokentrim-recent-reports-v1");
  if (raw === cachedRaw) return cachedParsed;
  cachedRaw = raw;
  cachedParsed = getRecentReports();
  return cachedParsed;
}

export function RecentReportsSection() {
  const reports = useSyncExternalStore(
    () => () => {},
    getSnapshot,
    () => EMPTY_LIST
  );

  if (reports.length === 0) return null;

  return (
    <section aria-label="Recent reports on this device" className="bg-[#0a0a0a] py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-lg border border-white/10 bg-[#1a1a1a] p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <History className="h-5 w-5 text-[#46CAEB]" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-white">Recent reports on this device</h2>
            </div>
            <span className="text-xs text-neutral-400">Stored locally in your browser</span>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((rep) => (
              <li key={rep.id}>
                <Link
                  href={rep.publicPath}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white transition-colors hover:border-white/25"
                >
                  <span className="font-mono">
                    ${Math.round(rep.annualSavings).toLocaleString("en-US")}/yr saved
                  </span>
                  <ArrowRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
