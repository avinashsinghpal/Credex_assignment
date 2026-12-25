import { Resend } from "resend";

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export async function sendReportEmail(params: {
  to: string;
  reportUrl: string;
  annualSavings: number;
  currentMonthly: number;
  optimisedMonthly: number;
}): Promise<{ sent: boolean; skippedReason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, skippedReason: "RESEND_API_KEY not configured" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || "TokenTrim <onboarding@resend.dev>";
  const resend = new Resend(apiKey);

  const annualStr = formatUsd(params.annualSavings);
  const currentStr = formatUsd(params.currentMonthly);
  const optimisedStr = formatUsd(params.optimisedMonthly);

  const { error } = await resend.emails.send({
    from,
    to: params.to,
    subject: `Your TokenTrim LLM Cost Audit — ${annualStr}/yr potential savings`,
    html: `
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Your TokenTrim LLM Cost Audit</h2>
        <p style="color: #475569; margin-top: 0;">Here is your saved deterministic breakdown from TokenTrim by Meterline:</p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Current monthly spend:</strong> ${currentStr}/mo</p>
          <p style="margin: 4px 0;"><strong>Optimised monthly spend:</strong> ${optimisedStr}/mo</p>
          <p style="margin: 4px 0; color: #059669;"><strong>Projected annual savings:</strong> ${annualStr}/yr</p>
        </div>
        <p>
          <a href="${params.reportUrl}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">
            View &amp; Share Your Report
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b; margin-top: 24px;">
          Note: Public report links strip your email and company name.
        </p>
      </div>
    `,
    text: `Your TokenTrim LLM Cost Audit\n\nCurrent: ${currentStr}/mo\nOptimised: ${optimisedStr}/mo\nProjected annual savings: ${annualStr}/yr\n\nView your shareable report: ${params.reportUrl}\n`,
  });

  if (error) {
    throw new Error(`Resend failed: ${error.message}`);
  }

  return { sent: true };
}
