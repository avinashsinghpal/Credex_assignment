import { z } from "zod";
import { MODELS } from "@/data/models";

const VALID_MODEL_IDS = new Set(MODELS.map((m) => m.id));

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multistep",
]);

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const ModelIdSchema = z
  .string()
  .min(1)
  .refine((id) => VALID_MODEL_IDS.has(id), {
    message: "Unknown model ID; must match a supported model in the catalog",
  });

export const WorkloadLineInputSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1).max(120),
  modelId: ModelIdSchema,
  requestsPerMonth: z.number().finite().min(0).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(0).max(1_000_000),
  avgOutputTokens: z.number().finite().min(0).max(1_000_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().finite().min(0).max(1),
  batchEligibleShare: z.number().finite().min(0).max(1),
});

export const WorkloadInputSchema = z.object({
  lines: z.array(WorkloadLineInputSchema).min(1).max(20),
});

function inferredField<T extends z.ZodTypeAny>(schema: T) {
  return z.object({
    value: schema,
    inferred: z.boolean(),
  });
}

/**
 * Structured JSON schema expected from the plain-English intake LLM.
 * Every extracted parameter carries `inferred: boolean` so the review UI
 * can badge assumed/estimated values before any cost is calculated.
 */
export const IntakeWorkloadLineSchema = z.object({
  label: z.string().trim().min(1).max(120),
  modelId: inferredField(ModelIdSchema),
  requestsPerMonth: inferredField(z.number().finite().min(0).max(1_000_000_000)),
  avgInputTokens: inferredField(z.number().finite().min(0).max(1_000_000)),
  avgOutputTokens: inferredField(z.number().finite().min(0).max(1_000_000)),
  taskType: inferredField(TaskTypeSchema),
  qualityRequirement: inferredField(QualityRequirementSchema),
  repeatedPrefixShare: inferredField(z.number().finite().min(0).max(1)),
  batchEligibleShare: inferredField(z.number().finite().min(0).max(1)),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(IntakeWorkloadLineSchema).min(1).max(10),
  summary: z.string().trim().max(300).optional(),
});

export type IntakeWorkloadLine = z.infer<typeof IntakeWorkloadLineSchema>;
export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;
export type ValidatedWorkloadLine = z.infer<typeof WorkloadLineInputSchema>;
