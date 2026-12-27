import { IntakeResponseSchema, type IntakeResponse } from "@/lib/schemas/workload";
import {
  INTAKE_MAX_TOKENS,
  INTAKE_TIMEOUT_MS,
  buildIntakeSystemPrompt,
  buildIntakeUserPrompt,
} from "./intake-prompt";

export type LlmProvider = "openai" | "anthropic" | "google";

export type IntakeCallResult =
  | { ok: true; data: IntakeResponse }
  | {
      ok: false;
      code: "AI_DISABLED" | "TIMEOUT" | "INVALID_OUTPUT" | "PROVIDER_ERROR";
      message: string;
      detail?: string;
    };

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

async function callProviderOnce(
  provider: LlmProvider,
  model: string,
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const signal = AbortSignal.timeout(INTAKE_TIMEOUT_MS);

  if (provider === "openai") {
    const baseUrl = process.env.LLM_BASE_URL?.trim().replace(/\/$/, "") || "https://api.openai.com/v1";
    const endpoint = `${baseUrl}/chat/completions`;
    const sendOpenAi = async (useMaxCompletionTokens: boolean) => {
      const payload: Record<string, unknown> = {
        model,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      };
      if (useMaxCompletionTokens) {
        payload.max_completion_tokens = INTAKE_MAX_TOKENS;
      } else {
        payload.temperature = 0;
        payload.max_tokens = INTAKE_MAX_TOKENS;
      }
      return fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal,
      });
    };

    let res = await sendOpenAi(false);
    if (res.status === 400) {
      const errText = await res.text();
      if (/max_completion_tokens|max_tokens|temperature/i.test(errText)) {
        res = await sendOpenAi(true);
      } else {
        throw new Error(`OpenAI error 400: ${errText.slice(0, 240)}`);
      }
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`OpenAI error ${res.status}: ${errText.slice(0, 240)}`);
    }
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return json.choices?.[0]?.message?.content ?? "";
  }

  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: INTAKE_MAX_TOKENS,
        temperature: 0,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
      signal,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Anthropic error ${res.status}: ${errText.slice(0, 240)}`);
    }
    const json = (await res.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    return json.content?.find((c) => c.type === "text")?.text ?? "";
  }

  // Google Gemini (supports both AI Studio `AIza...` and Vertex AI Express `AQ....` keys)
  const isVertexExpressKey = apiKey.startsWith("AQ.");
  const url = isVertexExpressKey
    ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`
    : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: INTAKE_MAX_TOKENS,
        responseMimeType: "application/json",
      },
    }),
    signal,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini error ${res.status}: ${errText.slice(0, 240)}`);
  }
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

export async function parseWorkloadWithLlm(
  sanitizedDescription: string
): Promise<IntakeCallResult> {
  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      code: "AI_DISABLED",
      message: "AI intake is not configured on this server. Please use the manual form below.",
    };
  }

  const rawProvider = (process.env.LLM_PROVIDER ?? "openai").toLowerCase();
  const rawModel = process.env.LLM_MODEL?.trim() ?? "";
  let provider: LlmProvider =
    rawProvider === "anthropic" || rawProvider === "google" || rawProvider === "gemini"
      ? rawProvider === "gemini"
        ? "google"
        : rawProvider
      : "openai";

  if (
    rawModel.toLowerCase().startsWith("gemini") ||
    apiKey.startsWith("AIza") ||
    apiKey.startsWith("AQ.")
  ) {
    provider = "google";
  } else if (rawModel.toLowerCase().startsWith("claude") || apiKey.startsWith("sk-ant-")) {
    provider = "anthropic";
  }

  const defaultModel =
    provider === "anthropic"
      ? "claude-haiku-5-5"
      : provider === "google"
        ? "gemini-2.5-flash"
        : "gpt-4o-mini";
  const model = rawModel || defaultModel;

  const systemPrompt = buildIntakeSystemPrompt();
  const userPrompt = buildIntakeUserPrompt(sanitizedDescription);

  const maxAttempts = 2; // Initial call + at most 1 retry
  let activeModel = model;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const rawText = await callProviderOnce(
        provider,
        activeModel,
        apiKey,
        systemPrompt,
        userPrompt
      );
      const cleaned = stripJsonFences(rawText);
      const parsedRaw: unknown = JSON.parse(cleaned);
      const normalized = Array.isArray(parsedRaw) ? { lines: parsedRaw } : parsedRaw;
      const validated = IntakeResponseSchema.safeParse(normalized);
      if (validated.success) {
        return { ok: true, data: validated.data };
      }
      console.error("[intake] Zod validation failed:", validated.error.issues);
      if (attempt === maxAttempts) {
        return {
          ok: false,
          code: "INVALID_OUTPUT",
          message:
            "AI intake returned an unexpected structure. Please review or enter your workload manually.",
          detail: validated.error.issues[0]?.message,
        };
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(`[intake] Attempt ${attempt} failed (${provider}/${activeModel}):`, err);
      // If Gemini returns 404 for a stale model name, fall back to gemini-2.5-flash on retry
      if (attempt === 1 && provider === "google" && /404/.test(errMsg) && activeModel !== "gemini-2.5-flash") {
        activeModel = "gemini-2.5-flash";
      }
      const isTimeout = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      if (attempt === maxAttempts) {
        return {
          ok: false,
          code: isTimeout ? "TIMEOUT" : "PROVIDER_ERROR",
          message: isTimeout
            ? "AI intake timed out. Please enter your workload manually below."
            : "AI intake could not parse your description right now. Please use the manual form below.",
          detail: errMsg.slice(0, 180),
        };
      }
    }
  }

  return {
    ok: false,
    code: "PROVIDER_ERROR",
    message: "AI intake failed. Please use the manual form below.",
  };
}
