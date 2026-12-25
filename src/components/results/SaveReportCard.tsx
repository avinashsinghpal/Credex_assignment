"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Mail, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SPEND_BANDS } from "@/lib/schemas/report";
import { addRecentReport } from "@/lib/recent-reports";
import type { ValidatedWorkloadLine } from "@/lib/schemas/workload";

export function SaveReportCard({
  lines,
  annualSavings = 0,
  alertOnlyMode = false,
  showMeterlineCta = false,
}: {
  lines: ValidatedWorkloadLine[];
  annualSavings?: number;
  alertOnlyMode?: boolean;
  showMeterlineCta?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState<string>("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [publicPath, setPublicPath] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines,
          email,
          company,
          role,
          spendBand,
          alertOnly: alertOnlyMode,
          website,
        }),
      });

      const payload = (await res.json()) as
        | { data: { reportId: string; reportUrl: string; publicPath: string; emailSent: boolean } }
        | { error: { code: string; message: string } };

      if (!res.ok || "error" in payload) {
        const msg = "error" in payload ? payload.error.message : "Could not save report.";
        toast.error(msg);
        return;
      }

      setSavedUrl(payload.data.reportUrl);
      setPublicPath(payload.data.publicPath);
      addRecentReport({
        id: payload.data.reportId,
        publicPath: payload.data.publicPath,
        annualSavings,
        createdAt: new Date().toISOString(),
      });
      toast.success(
        payload.data.emailSent
          ? "Report saved and emailed! Your shareable link is ready."
          : "Report saved! Your shareable link is ready."
      );
    } catch {
      toast.error("Network error while saving your report.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!savedUrl) return;
    try {
      await navigator.clipboard.writeText(savedUrl);
      setCopied(true);
      toast.success("Shareable link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link automatically");
    }
  }

  return (
    <Card id="save-report" className="border-border/80">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              {alertOnlyMode ? (
                <>
                  <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
                  Tell me when prices drop for my stack
                </>
              ) : (
                <>
                  <Share2 className="h-5 w-5 text-primary" aria-hidden="true" />
                  Save &amp; share this audit
                </>
              )}
            </CardTitle>
            <CardDescription className="mt-1">
              {alertOnlyMode
                ? "We'll save your stack snapshot and email you when provider price drops unlock meaningful savings."
                : "Get a permanent, shareable URL (email & company are stripped from the public page) plus a copy in your inbox."}
            </CardDescription>
          </div>
          {showMeterlineCta && !alertOnlyMode && (
            <Badge>Includes optional Meterline intro</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {savedUrl && publicPath ? (
          <div className="space-y-4 rounded-lg border border-primary/40 bg-accent/25 p-4">
            <p className="text-sm font-medium">Your public report is live (PII stripped):</p>
            <div className="flex flex-wrap items-center gap-2">
              <Input readOnly value={savedUrl} aria-label="Shareable report URL" className="flex-1 font-mono text-xs" />
              <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="mr-1.5 h-4 w-4 text-primary" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Copy
                  </>
                )}
              </Button>
              <Link
                href={publicPath}
                className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Open report
                <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {/* Honeypot field */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="lead-email">
                Work or personal email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lead-company">Company (optional, never shown publicly)</Label>
              <Input
                id="lead-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme AI"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lead-role">Role (optional)</Label>
              <Input
                id="lead-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="CTO / Staff Engineer"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="lead-spend-band">Current monthly LLM spend band (optional)</Label>
              <Select value={spendBand} onValueChange={(v) => setSpendBand(v ?? "")}>
                <SelectTrigger id="lead-spend-band">
                  <SelectValue placeholder="Select a spend band" />
                </SelectTrigger>
                <SelectContent>
                  {SPEND_BANDS.map((band) => (
                    <SelectItem key={band} value={band}>
                      {band}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end sm:col-span-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Saving report..."
                  : alertOnlyMode
                    ? "Save & notify me on price drops"
                    : "Email me this report & get share link"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
