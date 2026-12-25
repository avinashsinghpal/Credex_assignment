import { ImageResponse } from "next/og";
import { getPublicReportById } from "@/lib/server/reports-repo";

export const alt = "TokenTrim LLM Cost Audit — Projected Savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  const annual = report ? formatUsd(report.analysisResult.totalAnnualSavings) : "$0";
  const current = report ? formatUsd(report.analysisResult.totalCurrentMonthly) : "$0";
  const optimised = report ? formatUsd(report.analysisResult.totalOptimisedMonthly) : "$0";
  const lineCount = report ? report.analysisResult.lines.length : 0;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0b1120",
          color: "#f8fafc",
          padding: "56px 64px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                backgroundColor: "#10b981",
                color: "#052e16",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "24px",
              }}
            >
              T
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
                TokenTrim
              </span>
              <span style={{ fontSize: "16px", color: "#94a3b8" }}>
                by Meterline · Deterministic LLM Cost Audit
              </span>
            </div>
          </div>
          <div
            style={{
              fontSize: "18px",
              color: "#34d399",
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              padding: "8px 18px",
              borderRadius: "999px",
            }}
          >
            {lineCount} {lineCount === 1 ? "workload" : "workloads"} analyzed
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ fontSize: "24px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Projected Annual Savings
          </span>
          <span
            style={{
              fontSize: "96px",
              fontWeight: 800,
              color: "#34d399",
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
            }}
          >
            {annual}/yr
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #1e293b",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", gap: "48px" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "18px", color: "#94a3b8" }}>Current Spend</span>
              <span style={{ fontSize: "34px", fontWeight: 700 }}>{current}/mo</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "18px", color: "#94a3b8" }}>Optimised Spend</span>
              <span style={{ fontSize: "34px", fontWeight: 700, color: "#34d399" }}>
                {optimised}/mo
              </span>
            </div>
          </div>
          <span style={{ fontSize: "22px", color: "#e2e8f0" }}>
            Run your own free audit →
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
