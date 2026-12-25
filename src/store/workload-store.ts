"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { QualityRequirement, TaskType } from "@/data/tiers";
import type { IntakeWorkloadLine } from "@/lib/schemas/workload";

export interface InferredMap {
  modelId: boolean;
  requestsPerMonth: boolean;
  avgInputTokens: boolean;
  avgOutputTokens: boolean;
  taskType: boolean;
  qualityRequirement: boolean;
  repeatedPrefixShare: boolean;
  batchEligibleShare: boolean;
}

export interface PersistedWorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  inferred?: InferredMap;
}

const DEFAULT_INFERRED: InferredMap = {
  modelId: false,
  requestsPerMonth: false,
  avgInputTokens: false,
  avgOutputTokens: false,
  taskType: false,
  qualityRequirement: false,
  repeatedPrefixShare: false,
  batchEligibleShare: false,
};

export function createDefaultLine(index = 0): PersistedWorkloadLine {
  return {
    id: `line-default-${index}`,
    label: index === 0 ? "Support Bot" : `Workload ${index + 1}`,
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 450,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchEligibleShare: 0,
    inferred: { ...DEFAULT_INFERRED },
  };
}

export function fromIntakeLine(line: IntakeWorkloadLine, index: number): PersistedWorkloadLine {
  return {
    id: `line-${Date.now()}-${index}`,
    label: line.label,
    modelId: line.modelId.value,
    requestsPerMonth: line.requestsPerMonth.value,
    avgInputTokens: line.avgInputTokens.value,
    avgOutputTokens: line.avgOutputTokens.value,
    taskType: line.taskType.value,
    qualityRequirement: line.qualityRequirement.value,
    repeatedPrefixShare: line.repeatedPrefixShare.value,
    batchEligibleShare: line.batchEligibleShare.value,
    inferred: {
      modelId: line.modelId.inferred,
      requestsPerMonth: line.requestsPerMonth.inferred,
      avgInputTokens: line.avgInputTokens.inferred,
      avgOutputTokens: line.avgOutputTokens.inferred,
      taskType: line.taskType.inferred,
      qualityRequirement: line.qualityRequirement.inferred,
      repeatedPrefixShare: line.repeatedPrefixShare.inferred,
      batchEligibleShare: line.batchEligibleShare.inferred,
    },
  };
}

interface WorkloadStoreState {
  description: string;
  activeTab: "ai" | "manual";
  lines: PersistedWorkloadLine[];
  parseSummary: string | null;
  hasCalculated: boolean;
  setDescription: (description: string) => void;
  setActiveTab: (tab: "ai" | "manual") => void;
  setLines: (lines: PersistedWorkloadLine[]) => void;
  setParseSummary: (summary: string | null) => void;
  setHasCalculated: (val: boolean) => void;
  resetAll: () => void;
}

export const useWorkloadStore = create<WorkloadStoreState>()(
  persist(
    (set) => ({
      description: "",
      activeTab: "ai",
      lines: [createDefaultLine(0)],
      parseSummary: null,
      hasCalculated: false,
      setDescription: (description) => set({ description }),
      setActiveTab: (activeTab) => set({ activeTab }),
      setLines: (lines) => set({ lines }),
      setParseSummary: (parseSummary) => set({ parseSummary }),
      setHasCalculated: (hasCalculated) => set({ hasCalculated }),
      resetAll: () =>
        set({
          description: "",
          activeTab: "ai",
          lines: [createDefaultLine(0)],
          parseSummary: null,
          hasCalculated: false,
        }),
    }),
    {
      name: "tokentrim-workload-v1",
    }
  )
);
