import { ImageResponse } from "next/og";

export const alt = "TokenTrim — Cut your LLM API bill without guessing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0a",
          color: "#ffffff",
          padding: "64px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            TokenTrim
          </span>
          <span
            style={{
              fontSize: "18px",
              color: "#66c7ff",
              backgroundColor: "rgba(0, 161, 255, 0.14)",
              border: "1px solid rgba(0, 161, 255, 0.35)",
              padding: "8px 18px",
              borderRadius: "999px",
            }}
          >
            by Meterline · Free LLM Cost Audit
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <span
            style={{
              fontSize: "72px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
            }}
          >
            Cut your LLM API bill without guessing
          </span>
          <span style={{ fontSize: "28px", color: "#a3a3a3", lineHeight: 1.35 }}>
            Deterministic savings across model downgrades, routing, prompt caching, batching, and
            20% committed capacity.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#d4d4d4",
          }}
        >
          <span>6 Providers · Official Pricing Sources</span>
          <span style={{ color: "#ffffff", fontWeight: 700 }}>No login required →</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
