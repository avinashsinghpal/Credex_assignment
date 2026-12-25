import { createClient } from "@supabase/supabase-js";
import type { WorkloadAnalysisResult, WorkloadLineInput } from "@/engine";

export interface PublicReportRecord {
  id: string;
  createdAt: string;
  workloadLines: WorkloadLineInput[];
  analysisResult: WorkloadAnalysisResult;
}

export interface LeadRecordInput {
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  alertOnly: boolean;
  reportId: string;
}

// In-memory fallback for local dev & tests when Supabase env vars are not configured
const localReports = new Map<string, PublicReportRecord>();
const localLeads: LeadRecordInput[] = [];

export function getLocalLeadsForTests(): readonly LeadRecordInput[] {
  return localLeads;
}

export function resetLocalReportsForTests(): void {
  localReports.clear();
  localLeads.length = 0;
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getPublicSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function saveReportAndLead(params: {
  report: PublicReportRecord;
  lead: LeadRecordInput;
}): Promise<void> {
  const { report, lead } = params;
  const supabase = getServiceSupabase();

  if (!supabase) {
    localReports.set(report.id, report);
    localLeads.push(lead);
    return;
  }

  const { error: reportErr } = await supabase.from("reports").insert({
    id: report.id,
    created_at: report.createdAt,
    workload_lines: report.workloadLines,
    analysis_result: report.analysisResult,
    total_current_monthly: Number(report.analysisResult.totalCurrentMonthly.toFixed(2)),
    total_optimised_monthly: Number(report.analysisResult.totalOptimisedMonthly.toFixed(2)),
    total_annual_savings: Number(report.analysisResult.totalAnnualSavings.toFixed(2)),
  });

  if (reportErr) {
    throw new Error(`Failed to persist report: ${reportErr.message}`);
  }

  const { error: leadErr } = await supabase.from("leads").insert({
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand || null,
    alert_only: lead.alertOnly,
    report_id: lead.reportId,
  });

  if (leadErr) {
    throw new Error(`Failed to persist lead: ${leadErr.message}`);
  }
}

export async function getPublicReportById(id: string): Promise<PublicReportRecord | null> {
  if (!/^[A-Za-z0-9_-]{6,32}$/.test(id)) return null;

  const supabase = getPublicSupabase();
  if (!supabase) {
    return localReports.get(id) ?? null;
  }

  const { data, error } = await supabase
    .from("reports")
    .select("id, created_at, workload_lines, analysis_result")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: String(data.id),
    createdAt: String(data.created_at),
    workloadLines: data.workload_lines as WorkloadLineInput[],
    analysisResult: data.analysis_result as WorkloadAnalysisResult,
  };
}
