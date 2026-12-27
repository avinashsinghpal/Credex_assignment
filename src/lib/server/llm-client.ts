import { IntakeResponseSchema, type IntakeResponse } from "@/lib/schemas/workload";
import {
  INTAKE_MAX_TOKENS,
  INTAKE_TIMEOUT_MS,
  buildIntakeSystemPrompt,
  buildIntakeUserPrompt,
} from "./intake-prompt";

export type LlmProvider = "openai" | "anthropic" | "google";

export type IntakeErrorCode =
  | "not_configured"
  | "provider_auth_failed"
  | "invalid_model"
  | "provider_rate_limited"
  | "invalid_llm_output"
  | "timeout"
  | "provider_error";

export type IntakeCallResult =
  | { ok: true; data: IntakeResponse }
  | {
      ok: false;
      code: IntakeErrorCode;
      httpStatus: number;
      message: string;
    };

class ProviderHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly safeBody: string
  ) {
    super(`HTTP ${status}: ${safeBody}`);
    this.name = "ProviderHttpError";
  }
}

export function redactSecrets(input: string, apiKey = ""): string {
  let out = input;
  if (apiKey && apiKey.length >= 4) {
    out = out.split(apiKey).join("[REDACTED]");
  }
  return out
    .replace(/([?&]key=)[^&\s]+/gi, "$1[REDACTED]")
    .replace(/\bAIza[A-Za-z0-9_-]{10,}\b/g, "[REDACTED]")
    .replace(/\bAQ\.[A-Za-z0-9_.-]{10,}\b/g, "[REDACTED]")
    .replace(/\bsk-[A-Za-z0-9_-]{10,}\b/g, "[REDACTED]");
}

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
): Promise<{ text: string; status: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INTAKE_TIMEOUT_MS);

  try {
    if (provider === "openai") {
      const baseUrl =
        process.env.LLM_BASE_URL?.trim().replace(/\/$/, "") || "https://api.openai.com/v1";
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
          signal: controller.signal,
        });
      };

      let res = await sendOpenAi(false);
      if (res.status === 400) {
        const errText = await res.text().catch(() => "");
        if (/max_completion_tokens|max_tokens|temperature/i.test(errText)) {
          res = await sendOpenAi(true);
        } else {
          throw new ProviderHttpError(400, redactSecrets(errText.slice(0, 240), apiKey));
        }
      }
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new ProviderHttpError(res.status, redactSecrets(errText.slice(0, 240), apiKey));
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return { text: json.choices?.[0]?.message?.content ?? "", status: res.status };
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
        signal: controller.signal,
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new ProviderHttpError(res.status, redactSecrets(errText.slice(0, 240), apiKey));
      }
      const json = (await res.json()) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      return {
        text: json.content?.find((c) => c.type === "text")?.text ?? "",
        status: res.status,
      };
    }

    // Google Gemini: always use generativelanguage.googleapis.com with x-goog-api-key header
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: INTAKE_MAX_TOKENS,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new ProviderHttpError(res.status, redactSecrets(errText.slice(0, 240), apiKey));
    }
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return {
      text: json.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
      status: res.status,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function parseWorkloadWithLlm(
  sanitizedDescription: string
): Promise<IntakeCallResult> {
  const apiKey = process.env.LLM_API_KEY?.trim() ?? "";
  const rawProvider = (process.env.LLM_PROVIDER ?? "").trim().toLowerCase();
  const model = process.env.LLM_MODEL?.trim() ?? "";

  if (!apiKey || !rawProvider || !model) {
    return {
      ok: false,
      code: "not_configured",
      httpStatus: 503,
      message: "AI intake is not configured on this server. Please use the manual form below.",
    };
  }

  const provider: LlmProvider | null =
    rawProvider === "openai"
      ? "openai"
      : rawProvider === "anthropic"
        ? "anthropic"
        : rawProvider === "google" || rawProvider === "gemini"
          ? "google"
          : null;

  if (!provider) {
    return {
      ok: false,
      code: "not_configured",
      httpStatus: 503,
      message: "AI intake provider is not configured. Please use the manual form below.",
    };
  }

  const systemPrompt = buildIntakeSystemPrompt();
  const baseUserPrompt = buildIntakeUserPrompt(sanitizedDescription);
  const maxAttempts = 2; // Initial call + at most 1 retry on malformed JSON/schema

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const startedAt = Date.now();
    const userPrompt =
      attempt === 1
        ? baseUserPrompt
        : `${baseUserPrompt}\n\nIMPORTANT: Return ONLY a valid raw JSON object matching the exact schema with no extra text or markdown.`;

    try {
      const { text, status } = await callProviderOnce(
        provider,
        model,
        apiKey,
        systemPrompt,
        userPrompt
      );
      const latencyMs = Date.now() - startedAt;
      const cleaned = stripJsonFences(text);
      const parsedRaw: unknown = JSON.parse(cleaned);
      const normalized = Array.isArray(parsedRaw) ? { lines: parsedRaw } : parsedRaw;
      const validated = IntakeResponseSchema.safeParse(normalized);

      if (validated.success) {
        console.info(
          `[intake] provider=${provider} model=${model} status=${status} latencyMs=${latencyMs} ok=true`
        );
        return { ok: true, data: validated.data };
      }

      const firstIssue = redactSecrets(
        validated.error.issues[0]?.message ?? "Schema validation failed",
        apiKey
      );
      console.error(
        `[intake] provider=${provider} model=${model} status=${status} latencyMs=${latencyMs} attempt=${attempt} error=schema_invalid msg=${firstIssue}`
      );
      if (attempt === maxAttempts) {
        return {
          ok: false,
          code: "invalid_llm_output",
          httpStatus: 422,
          message:
            "AI intake returned an unexpected structure. Please enter or edit your workload manually.",
        };
      }
    } catch (err) {
      const latencyMs = Date.now() - startedAt;

      if (err instanceof ProviderHttpError) {
        console.error(
          `[intake] provider=${provider} model=${model} status=${err.status} latencyMs=${latencyMs} attempt=${attempt} msg=${err.safeBody}`
        );

        if (err.status === 401 || err.status === 403) {
          return {
            ok: false,
            code: "provider_auth_failed",
            httpStatus: 503,
            message:
              "AI intake is temporarily unavailable. Please use the manual workload form below.",
          };
        }
        if (err.status === 404) {
          return {
            ok: false,
            code: "invalid_model",
            httpStatus: 502,
            message:
              "Configured AI model is invalid or unavailable. Please use the manual form below.",
          };
        }
        if (err.status === 429) {
          return {
            ok: false,
            code: "provider_rate_limited",
            httpStatus: 429,
            message:
              "AI provider rate limit reached. Please try again shortly or use the manual form below.",
          };
        }
        if (err.status >= 400 && err.status < 500) {
          return {
            ok: false,
            code: "provider_error",
            httpStatus: 502,
            message:
              "AI intake could not process that request. Please use the manual form below.",
          };
        }
        // 5xx: allow 1 retry
        if (attempt === maxAttempts) {
          return {
            ok: false,
            code: "provider_error",
            httpStatus: 502,
            message:
              "AI intake encountered an upstream error. Please use the manual form below.",
          };
        }
        continue;
      }

      const isTimeout =
        err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      const safeErr = redactSecrets(err instanceof Error ? err.message : String(err), apiKey);
      console.error(
        `[intake] provider=${provider} model=${model} status=${isTimeout ? 504 : 0} latencyMs=${latencyMs} attempt=${attempt} msg=${safeErr}`
      );

      if (isTimeout) {
        return {
          ok: false,
          code: "timeout",
          httpStatus: 504,
          message:
            "AI intake timed out. Please try again or enter your workload manually below.",
        };
      }

      // SyntaxError from JSON.parse or transient network error: allow 1 retry
      if (attempt === maxAttempts) {
        const isJsonError = err instanceof SyntaxError;
        return {
          ok: false,
          code: isJsonError ? "invalid_llm_output" : "provider_error",
          httpStatus: isJsonError ? 422 : 502,
          message: isJsonError
            ? "AI intake returned malformed JSON. Please enter or edit your workload manually."
            : "AI intake could not parse your description right now. Please use the manual form below.",
        };
      }
    }
  }

  return {
    ok: false,
    code: "provider_error",
    httpStatus: 502,
    message: "AI intake failed. Please use the manual form below.",
  };
}
