import { beforeEach, describe, expect, it } from "vitest";
import { resetLocalLimitersForTests } from "@/lib/server/rate-limit";
import {
  getLocalLeadsForTests,
  getPublicReportById,
  resetLocalReportsForTests,
} from "@/lib/server/reports-repo";
import { POST } from "./route";

const SAMPLE_LINES = [
  {
    id: "line-1",
    label: "Support Bot",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 450,
    taskType: "chat" as const,
    qualityRequirement: "good_enough" as const,
    repeatedPrefixShare: 0.6,
    batchEligibleShare: 0,
  },
];

function makeRequest(body: unknown, ip = "10.0.0.2"): Request {
  return new Request("http://localhost:3000/api/reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/reports", () => {
  beforeEach(() => {
    resetLocalLimitersForTests();
    resetLocalReportsForTests();
  });

  it("saves a sanitized public report and stores PII separately in leads", async () => {
    const res = await POST(
      makeRequest({
        lines: SAMPLE_LINES,
        email: "founder@acme.ai",
        company: "Acme AI",
        role: "CTO",
        spendBand: "$2k – $10k/mo",
        website: "",
      })
    );

    expect(res.status).toBe(201);
    const json = (await res.json()) as {
      data: { reportId: string; reportUrl: string; publicPath: string };
    };
    expect(json.data.reportId).toHaveLength(12);
    expect(json.data.publicPath).toBe(`/r/${json.data.reportId}`);

    const publicReport = await getPublicReportById(json.data.reportId);
    expect(publicReport).not.toBeNull();
    expect(JSON.stringify(publicReport)).not.toContain("founder@acme.ai");
    expect(JSON.stringify(publicReport)).not.toContain("Acme AI");

    const leads = getLocalLeadsForTests();
    expect(leads).toHaveLength(1);
    expect(leads[0].email).toBe("founder@acme.ai");
    expect(leads[0].company).toBe("Acme AI");
    expect(leads[0].reportId).toBe(json.data.reportId);
  });

  it("ignores honeypot submissions without saving PII", async () => {
    const res = await POST(
      makeRequest({
        lines: SAMPLE_LINES,
        email: "bot@spam.test",
        company: "SpamCorp",
        website: "https://spam.example.com",
      })
    );

    expect(res.status).toBe(200);
    expect(getLocalLeadsForTests()).toHaveLength(0);
  });

  it("rejects invalid email addresses with 400", async () => {
    const res = await POST(
      makeRequest({
        lines: SAMPLE_LINES,
        email: "not-an-email",
        website: "",
      })
    );
    expect(res.status).toBe(400);
  });
});
