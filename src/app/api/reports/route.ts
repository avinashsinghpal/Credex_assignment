import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import { analyzeWorkload } from "@/engine";
import { SaveReportRequestSchema } from "@/lib/schemas/report";
import { sendReportEmail } from "@/lib/server/email";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { saveReportAndLead } from "@/lib/server/reports-repo";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true;
  if (!token) return false;

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Invalid JSON payload." } },
      { status: 400 }
    );
  }

  const parsed = SaveReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Please check your inputs.",
        },
      },
      { status: 400 }
    );
  }

  // Honeypot triggered: pretend success without storing PII or sending email
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ data: { reportId: "ignored", reportUrl: "/" } }, { status: 200 });
  }

  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(`report:${ip}`, 5, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many report submissions. Please wait a minute and try again.",
        },
      },
      { status: 429 }
    );
  }

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      {
        error: {
          code: "BOT_CHECK_FAILED",
          message: "Verification failed. Please refresh and try again.",
        },
      },
      { status: 400 }
    );
  }

  // Re-run deterministic cost engine server-side so client cannot forge numbers
  const analysisResult = analyzeWorkload(parsed.data.lines);
  const reportId = nanoid(12);

  await saveReportAndLead({
    report: {
      id: reportId,
      createdAt: new Date().toISOString(),
      workloadLines: parsed.data.lines,
      analysisResult,
    },
    lead: {
      email: parsed.data.email,
      company: parsed.data.company || undefined,
      role: parsed.data.role || undefined,
      spendBand: parsed.data.spendBand || undefined,
      alertOnly: parsed.data.alertOnly,
      reportId,
    },
  });

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || new URL(request.url).origin;
  const reportUrl = `${baseUrl}/r/${reportId}`;

  let emailSent = false;
  try {
    const mailRes = await sendReportEmail({
      to: parsed.data.email,
      reportUrl,
      annualSavings: analysisResult.totalAnnualSavings,
      currentMonthly: analysisResult.totalCurrentMonthly,
      optimisedMonthly: analysisResult.totalOptimisedMonthly,
    });
    emailSent = mailRes.sent;
  } catch {
    // Non-fatal: report is already saved and share URL works
    emailSent = false;
  }

  return NextResponse.json(
    {
      data: {
        reportId,
        reportUrl,
        publicPath: `/r/${reportId}`,
        emailSent,
      },
    },
    { status: 201 }
  );
}
