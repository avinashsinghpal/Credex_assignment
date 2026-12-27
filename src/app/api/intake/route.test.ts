import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetLocalLimitersForTests } from "@/lib/server/rate-limit";
import { POST } from "./route";

const EXAMPLE_PROMPT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const SECRET_TEST_KEY = "AQ.TestSecretKeyNeverLeak1234567890";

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
    process.env.LLM_PROVIDER = "google";
    process.env.LLM_MODEL = "gemini-2.5-flash";
    process.env.LLM_API_KEY = SECRET_TEST_KEY;
    process.env.DAILY_LLM_SPEND_CAP_USD = "5.00";
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.LLM_API_KEY;
    delete process.env.LLM_PROVIDER;
    delete process.env.LLM_MODEL;
  });

  it("sends Gemini requests to generativelanguage.googleapis.com with x-goog-api-key header and parses 2 lines", async () => {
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
          candidates: [{ content: { parts: [{ text: JSON.stringify(mockPayload) }] } }],
        }),
        { status: 200 }
      )
    );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
    );
    expect(calledUrl).not.toContain("key=");
    expect((calledInit.headers as Record<string, string>)["x-goog-api-key"]).toBe(SECRET_TEST_KEY);

    const json = (await res.json()) as { data: typeof mockPayload };
    expect(json.data.lines).toHaveLength(2);
    expect(json.data.lines[0].taskType.value).toBe("chat");
    expect(json.data.lines[1].taskType.value).toBe("classification_extraction");
  });

  it("rejects inputs longer than 1,500 characters with 400 invalid_input", async () => {
    const res = await POST(makeRequest({ description: "a".repeat(1501) }));
    expect(res.status).toBe(400);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("invalid_input");
  });

  it("returns 503 not_configured when LLM env vars are missing", async () => {
    delete process.env.LLM_API_KEY;
    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(503);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("not_configured");
  });

  it("maps upstream 401 to 503 provider_auth_failed and never leaks the API key", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(`Unauthorized for key ${SECRET_TEST_KEY}`, { status: 401 })
    );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(503);
    const json = (await res.json()) as { error: { code: string; message: string } };
    expect(json.error.code).toBe("provider_auth_failed");
    expect(json.error.message).not.toContain(SECRET_TEST_KEY);
    expect(JSON.stringify(errSpy.mock.calls)).not.toContain(SECRET_TEST_KEY);
  });

  it("maps upstream 404 to invalid_model", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("models/bad-model is not found", { status: 404 })
    );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(502);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("invalid_model");
  });

  it("maps upstream 429 to 429 provider_rate_limited", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Resource exhausted", { status: 429 })
    );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(429);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("provider_rate_limited");
  });

  it("maps AbortError timeout to 504 timeout", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const abortErr = new Error("The operation was aborted");
    abortErr.name = "AbortError";
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(abortErr);

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(504);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("timeout");
  });

  it("retries at most once on malformed JSON and returns 422 invalid_llm_output", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: "not-json" }] } }] }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: "{}" }] } }] }),
          { status: 200 }
        )
      );

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(422);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe("invalid_llm_output");
  });

  it("returns 503 ai_paused when daily spend cap is hit", async () => {
    process.env.DAILY_LLM_SPEND_CAP_USD = "0.004";
    const fetchMock = vi.spyOn(globalThis, "fetch");

    const res = await POST(makeRequest({ description: EXAMPLE_PROMPT }));
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
    const json = (await res.json()) as { error: { code: string; message: string } };
    expect(json.error.code).toBe("ai_paused");
    expect(json.error.message).toContain("AI intake paused");
  });
});
