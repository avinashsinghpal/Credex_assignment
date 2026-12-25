"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Sparkles, Wand2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MODELS, PROVIDER_LABELS, type ProviderId } from "@/data/models";
import { TASK_TYPES, type QualityRequirement, type TaskType } from "@/data/tiers";
import { analyzeWorkload, type WorkloadAnalysisResult, type WorkloadLineInput } from "@/engine";
import type { IntakeResponse, IntakeWorkloadLine } from "@/lib/schemas/workload";

const MAX_CHARS = 1500;
const EXAMPLE_DESCRIPTION =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const PROVIDERS_ORDER: ProviderId[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
];

interface EditableLine {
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
  inferred: {
    modelId: boolean;
    requestsPerMonth: boolean;
    avgInputTokens: boolean;
    avgOutputTokens: boolean;
    taskType: boolean;
    qualityRequirement: boolean;
    repeatedPrefixShare: boolean;
    batchEligibleShare: boolean;
  };
}

function toEditableLine(line: IntakeWorkloadLine, idx: number): EditableLine {
  return {
    id: `line-${idx + 1}`,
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

function makeBlankEditableLine(idx: number): EditableLine {
  return {
    id: `line-${idx + 1}`,
    label: `Workload ${idx + 1}`,
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 50_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 350,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0,
    inferred: {
      modelId: false,
      requestsPerMonth: false,
      avgInputTokens: false,
      avgOutputTokens: false,
      taskType: false,
      qualityRequirement: false,
      repeatedPrefixShare: false,
      batchEligibleShare: false,
    },
  };
}

function InferredBadge({ inferred }: { inferred: boolean }) {
  return inferred ? (
    <Badge variant="secondary" className="text-[10px] font-medium">
      Inferred
    </Badge>
  ) : (
    <Badge variant="outline" className="text-[10px] font-medium">
      From text
    </Badge>
  );
}

export function WorkloadIntake() {
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reviewLines, setReviewLines] = useState<EditableLine[] | null>(null);
  const [parseSummary, setParseSummary] = useState<string | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<WorkloadAnalysisResult | null>(null);

  async function handleParse() {
    setErrorMessage(null);
    setAnalysisPreview(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const payload = (await res.json()) as
        | { data: IntakeResponse }
        | { error: { code: string; message: string } };

      if (!res.ok || "error" in payload) {
        const msg =
          "error" in payload
            ? payload.error.message
            : "Could not parse workload. Please use the manual form below.";
        setErrorMessage(msg);
        if (!reviewLines || reviewLines.length === 0) {
          setReviewLines([makeBlankEditableLine(0)]);
        }
        return;
      }

      setReviewLines(payload.data.lines.map(toEditableLine));
      setParseSummary(payload.data.summary ?? null);
    } catch {
      setErrorMessage(
        "Network error while contacting AI intake. Switched to manual workload entry below."
      );
      if (!reviewLines || reviewLines.length === 0) {
        setReviewLines([makeBlankEditableLine(0)]);
      }
    } finally {
      setIsLoading(false);
    }
  }

  function updateLine<K extends keyof EditableLine>(index: number, field: K, value: EditableLine[K]) {
    setReviewLines((prev) => {
      if (!prev) return prev;
      return prev.map((line, i) => (i === index ? { ...line, [field]: value } : line));
    });
  }

  function handleCalculate() {
    if (!reviewLines || reviewLines.length === 0) return;
    const inputs: WorkloadLineInput[] = reviewLines.map((line) => ({
      id: line.id,
      label: line.label || "Workload",
      modelId: line.modelId,
      requestsPerMonth: Number(line.requestsPerMonth) || 0,
      avgInputTokens: Number(line.avgInputTokens) || 0,
      avgOutputTokens: Number(line.avgOutputTokens) || 0,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: Number(line.repeatedPrefixShare) || 0,
      batchEligibleShare: Number(line.batchEligibleShare) || 0,
    }));
    setAnalysisPreview(analyzeWorkload(inputs));
  }

  const remainingChars = MAX_CHARS - description.length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
                Describe your LLM workload
              </CardTitle>
              <CardDescription className="mt-1">
                Paste a plain-English summary and we will extract structured lines for you to
                review before calculating costs.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDescription(EXAMPLE_DESCRIPTION)}
            >
              <Wand2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Try example
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="workload-description">Workload description</Label>
            <Textarea
              id="workload-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={MAX_CHARS}
              rows={4}
              placeholder={EXAMPLE_DESCRIPTION}
              aria-describedby="char-counter"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span id="char-counter">
                {description.length} / {MAX_CHARS} characters ({remainingChars} remaining)
              </span>
              <button
                type="button"
                className="underline underline-offset-4 hover:text-foreground"
                onClick={() => {
                  setErrorMessage(null);
                  setParseSummary(null);
                  setReviewLines((prev) => prev ?? [makeBlankEditableLine(0)]);
                }}
              >
                Enter manually instead
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={handleParse}
              disabled={isLoading || description.trim().length < 10}
            >
              {isLoading ? "Parsing workload..." : "Parse my workload"}
            </Button>
          </div>

          {isLoading && (
            <div className="space-y-2 pt-2" aria-live="polite">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}

          {errorMessage && (
            <Alert variant="destructive" aria-live="polite">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>AI intake unavailable</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {reviewLines && (
        <section aria-label="Review and edit workload" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Review &amp; edit extracted workload</h2>
              <p className="text-sm text-muted-foreground">
                {parseSummary ??
                  "Verify the values below before running the deterministic cost engine."}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setReviewLines((prev) => [...(prev ?? []), makeBlankEditableLine(prev?.length ?? 0)])
              }
            >
              + Add line
            </Button>
          </div>

          {reviewLines.map((line, index) => (
            <Card key={line.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Input
                    aria-label={`Workload ${index + 1} label`}
                    value={line.label}
                    onChange={(e) => updateLine(index, "label", e.target.value)}
                    className="max-w-xs font-medium"
                  />
                  {reviewLines.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setReviewLines((prev) =>
                          prev ? prev.filter((_, i) => i !== index) : prev
                        )
                      }
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`model-${line.id}`}>Current model</Label>
                    <InferredBadge inferred={line.inferred.modelId} />
                  </div>
                  <Select
                    value={line.modelId}
                    onValueChange={(val) => {
                      if (val) updateLine(index, "modelId", val);
                    }}
                  >
                    <SelectTrigger id={`model-${line.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDERS_ORDER.map((provider) => (
                        <SelectGroup key={provider}>
                          <SelectLabel>{PROVIDER_LABELS[provider]}</SelectLabel>
                          {MODELS.filter((m) => m.provider === provider).map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.displayName}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`task-${line.id}`}>Task type</Label>
                    <InferredBadge inferred={line.inferred.taskType} />
                  </div>
                  <Select
                    value={line.taskType}
                    onValueChange={(val) => {
                      if (val) updateLine(index, "taskType", val as TaskType);
                    }}
                  >
                    <SelectTrigger id={`task-${line.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_TYPES.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`req-${line.id}`}>Requests / month</Label>
                    <InferredBadge inferred={line.inferred.requestsPerMonth} />
                  </div>
                  <Input
                    id={`req-${line.id}`}
                    type="number"
                    min={0}
                    value={line.requestsPerMonth}
                    onChange={(e) => updateLine(index, "requestsPerMonth", Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`qual-${line.id}`}>Quality bar</Label>
                    <InferredBadge inferred={line.inferred.qualityRequirement} />
                  </div>
                  <Select
                    value={line.qualityRequirement}
                    onValueChange={(val) => {
                      if (val) updateLine(index, "qualityRequirement", val as QualityRequirement);
                    }}
                  >
                    <SelectTrigger id={`qual-${line.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="must_stay_frontier">Must stay frontier</SelectItem>
                      <SelectItem value="good_enough">Good enough is fine</SelectItem>
                      <SelectItem value="cheapest_that_works">Cheapest that works</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`in-${line.id}`}>Avg input tokens</Label>
                    <InferredBadge inferred={line.inferred.avgInputTokens} />
                  </div>
                  <Input
                    id={`in-${line.id}`}
                    type="number"
                    min={0}
                    value={line.avgInputTokens}
                    onChange={(e) => updateLine(index, "avgInputTokens", Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`out-${line.id}`}>Avg output tokens</Label>
                    <InferredBadge inferred={line.inferred.avgOutputTokens} />
                  </div>
                  <Input
                    id={`out-${line.id}`}
                    type="number"
                    min={0}
                    value={line.avgOutputTokens}
                    onChange={(e) => updateLine(index, "avgOutputTokens", Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`prefix-${line.id}`}>Repeated prefix (%)</Label>
                    <InferredBadge inferred={line.inferred.repeatedPrefixShare} />
                  </div>
                  <Input
                    id={`prefix-${line.id}`}
                    type="number"
                    min={0}
                    max={100}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "repeatedPrefixShare",
                        Math.min(1, Math.max(0, Number(e.target.value) / 100))
                      )
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Label htmlFor={`batch-${line.id}`}>Batch-eligible (%)</Label>
                    <InferredBadge inferred={line.inferred.batchEligibleShare} />
                  </div>
                  <Input
                    id={`batch-${line.id}`}
                    type="number"
                    min={0}
                    max={100}
                    value={Math.round(line.batchEligibleShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "batchEligibleShare",
                        Math.min(1, Math.max(0, Number(e.target.value) / 100))
                      )
                    }
                  />
                </div>
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-end">
            <Button type="button" size="lg" onClick={handleCalculate}>
              Calculate savings
            </Button>
          </div>

          {analysisPreview && (
            <Alert aria-live="polite">
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>Deterministic breakdown ready</AlertTitle>
              <AlertDescription>
                Current: ${analysisPreview.totalCurrentMonthly.toFixed(2)}/mo → Optimised: $
                {analysisPreview.totalOptimisedMonthly.toFixed(2)}/mo (Estimated annual savings: $
                {analysisPreview.totalAnnualSavings.toFixed(0)}/yr). Full results visualization
                arrives in Phase 4.
              </AlertDescription>
            </Alert>
          )}
        </section>
      )}
    </div>
  );
}
