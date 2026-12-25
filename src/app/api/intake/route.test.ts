import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetLocalLimitersForTests } from "@/lib/server/rate-limit";
import { POST } from "./route";

const EXAMPLE_PROMPT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

function makeRequest(body: unknown, ip = "10.0.0.1"): Request {
  return new Request("http://localhost:3000/api/intake", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/intake", () => {
  beforeEach(() => {
    resetLocalLimitersForTests();
    process.env.LLM_PROVIDER = "openai";
    process.env.LLM_MODEL = "gpt-6-luna";
    process.env.LLM_API_KEY = "test-key";
    process.env.DAILY_LLM_SPEND_CAP_USD = "5.00";
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.LLM_API_KEY;
  });

  it("parses the support bot + nightly ticket tagging example into two lines with inferred markers", async () => {
    const mockPayload = {
      lines: [
        {
          label: "Support Bot",
          modelId: { value: "gpt-6.3-astra", inferred: true },
          requestsPerMonth: { value: 40000, inferred: false },
          avgInputTokens: { value: 2500, inferred: true },
          avgOutputTokens: { value: 400, inferred: true },
          taskType: { value: "chat", inferred: false },
          qualityRequirement: { value: "good_enough", inferred: true },
          repeatedPrefixShare: { value: 0.7, inferred: false },
          batchEligibleShare: { value: 0, inferred: true },
        },
        {
          label: "Nightly Ticket Tagging",
          modelId: { value: "gpt-6.3-astra", inferred: true },
          requestsPerMonth: { value: 200000, inferred: false },
          avgInputTokens: { value: 800, inferred: true },
          avgOutputTokens: { value: 60, inferred: true },
          taskType: { value: "classification_extraction", inferred: false },
          qualityRequirement: { value: "cheapest_that_works", inferred: true },
          repeatedPrefixShare: { value: 0.4, inferred: true },
          batchEligibleShare: { value: 1.0, inferred: false },
        },
      ],
      summary: "Parsed 2 workload lines: support bot chat and nightly ticket tagging.",
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(mockPayload) } }],
        }),
        { status: 200 }
      )
    );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const json = (await res.json()) as { data: typeof mockPayload };
    expect(json.data.lines).toHaveLength(2);
    expect(json.data.lines[0].taskType.value).toBe("chat");
    expect(json.data.lines[0].modelId.inferred).toBe(true);
    expect(json.data.lines[1].taskType.value).toBe("classification_extraction");
    expect(json.data.lines[1].batchEligibleShare.value).toBe(1);
  });

  it("rejects inputs longer than 1,500 characters", async () => {
    const res = await POST(makeRequest({ description: "a".repeat(1501) }));
    expect(res.status).toBe(400);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("INPUT_TOO_LONG");
  });

  it("retries at most once on invalid LLM JSON and falls back cleanly", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ choices: [{ message: { content: "not-json" } }] }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ choices: [{ message: { content: "{}" } }] }), {
          status: 200,
        })
      );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("INVALID_OUTPUT");
  });

  it("returns DAILY_CAP_REACHED ('AI intake paused') when daily spend cap is hit", async () => {
    process.env.DAILY_LLM_SPEND_CAP_USD = "0.004"; // Below single 0.005 reservation
    const fetchMock = vi.spyOn(globalThis, "fetch");

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(429);
    expect(fetchMock).not.toHaveBeenCalled();
    const json = (await res.json()) as { error: { code: string; message: string } };
    expect(json.error.code).toBe("DAILY_CAP_REACHED");
    expect(json.error.message).toContain("AI intake paused");
  });
});
