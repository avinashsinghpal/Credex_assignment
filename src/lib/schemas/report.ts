import { z } from "zod";
import { WorkloadLineInputSchema } from "./workload";

export const SPEND_BANDS = [
  "< $500/mo",
  "$500 – $2k/mo",
  "$2k – $10k/mo",
  "$10k – $50k/mo",
  "$50k+/mo",
] as const;

export const SaveReportRequestSchema = z.object({
  lines: z.array(WorkloadLineInputSchema).min(1).max(20),
  email: z.string().trim().email("Please enter a valid work or personal email"),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  role: z.string().trim().max(80).optional().or(z.literal("")),
  spendBand: z.enum(SPEND_BANDS).optional().or(z.literal("")),
  alertOnly: z.boolean().optional().default(false),
  /** Honeypot field — legitimate users leave this empty */
  website: z.string().max(200).optional().default(""),
  turnstileToken: z.string().max(2048).optional(),
});

export type SaveReportRequest = z.infer<typeof SaveReportRequestSchema>;
