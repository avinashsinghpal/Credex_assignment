import { NextResponse } from "next/server";
import { z } from "zod";
import {
  MAX_INTAKE_CHARS,
  MIN_INTAKE_CHARS,
  sanitizeWorkloadDescription,
} from "@/lib/server/intake-prompt";
import { parseWorkloadWithLlm } from "@/lib/server/llm-client";
import { checkRateLimit, reserveDailyLlmSpend } from "@/lib/server/rate-limit";

const IntakeRequestSchema = z.object({
  description: z.string(),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Invalid JSON request body." } },
      { status: 400 }
    );
  }

  const parsed = IntakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: "Please provide a workload description." } },
      { status: 400 }
    );
  }

  const sanitized = sanitizeWorkloadDescription(parsed.data.description);
  if (sanitized.length < MIN_INTAKE_CHARS) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_INPUT",
          message: `Please enter at least ${MIN_INTAKE_CHARS} characters describing your workload.`,
        },
      },
      { status: 400 }
    );
  }
  if (sanitized.length > MAX_INTAKE_CHARS) {
    return NextResponse.json(
      {
        error: {
          code: "INPUT_TOO_LONG",
          message: `Description exceeds the ${MAX_INTAKE_CHARS}-character limit.`,
        },
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(`intake:${ip}`, 5, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many AI intake requests. Please wait a minute or use the manual form.",
        },
      },
      { status: 429 }
    );
  }

  const spendCheck = await reserveDailyLlmSpend();
  if (!spendCheck.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "DAILY_CAP_REACHED",
          message:
            "AI intake paused: daily budget cap reached. Please use the manual form below.",
        },
      },
      { status: 429 }
    );
  }

  const result = await parseWorkloadWithLlm(sanitized);
  if (!result.ok) {
    const status =
      result.code === "AI_DISABLED" ? 503 : result.code === "TIMEOUT" ? 504 : 502;
    return NextResponse.json(
      { error: { code: result.code, message: result.message, detail: result.detail } },
      { status }
    );
  }

  return NextResponse.json({ data: result.data }, { status: 200 });
}
