"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, HelpCircle, Plus, RotateCcw, Sparkles, Trash2, Wand2 } from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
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
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MODELS, PROVIDER_LABELS, type ProviderId } from "@/data/models";
import { TASK_TYPES, type QualityRequirement, type TaskType } from "@/data/tiers";
import { analyzeWorkload } from "@/engine";
import {
  WorkloadInputSchema,
  type IntakeResponse,
  type ValidatedWorkloadLine,
} from "@/lib/schemas/workload";
import {
  createDefaultLine,
  fromIntakeLine,
  useWorkloadStore,
  type PersistedWorkloadLine,
} from "@/store/workload-store";
import { ResultsView } from "@/components/results/ResultsView";
import { SaveReportCard } from "@/components/results/SaveReportCard";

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

function FieldTooltip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label={text}
        className="inline-flex text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-xs">{text}</TooltipContent>
    </Tooltip>
  );
}

function InferredBadge({ inferred }: { inferred?: boolean }) {
  if (inferred === undefined) return null;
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

export function WorkloadCalculator() {
  const {
    description,
    activeTab,
    lines,
    parseSummary,
    hasCalculated,
    setDescription,
    setActiveTab,
    setLines,
    setParseSummary,
    setHasCalculated,
    resetAll,
  } = useWorkloadStore();

  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [isParsing, setIsParsing] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const [showAiReview, setShowAiReview] = useState(false);
  const [alertOnlyMode, setAlertOnlyMode] = useState(false);

  const form = useForm<{ lines: ValidatedWorkloadLine[] }>({
    resolver: zodResolver(WorkloadInputSchema),
    defaultValues: { lines },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "lines",
  });

  const watchedLines = useWatch({ control: form.control, name: "lines" });

  const analysisResult = useMemo(() => {
    if (!hasCalculated || !watchedLines || watchedLines.length === 0) return null;
    try {
      return analyzeWorkload(watchedLines);
    } catch {
      return null;
    }
  }, [hasCalculated, watchedLines]);

  async function handleParsePlainEnglish() {
    setIntakeError(null);
    setHasCalculated(false);
    setIsParsing(true);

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
        const errCode = "error" in payload ? payload.error.code : "provider_error";
        const msg =
          "error" in payload
            ? payload.error.message
            : "AI intake unavailable. Switched to the manual form below.";
        setIntakeError(msg);
        if (errCode !== "invalid_input") {
          setActiveTab("manual");
        }
        return;
      }

      const parsedLines = payload.data.lines.map(fromIntakeLine);
      setLines(parsedLines);
      replace(parsedLines);
      setParseSummary(payload.data.summary ?? null);
      setShowAiReview(true);
    } catch {
      setIntakeError("Network error contacting AI intake. Switched to the manual form below.");
      setActiveTab("manual");
    } finally {
      setIsParsing(false);
    }
  }

  function handleFormSubmit(data: { lines: ValidatedWorkloadLine[] }) {
    const merged: PersistedWorkloadLine[] = data.lines.map((l, idx) => ({
      ...l,
      inferred: lines[idx]?.inferred,
    }));
    setLines(merged);
    setHasCalculated(true);
    setTimeout(() => {
      document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "ai" | "manual")}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="ai">
              <Sparkles className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Describe in Plain English
            </TabsTrigger>
            <TabsTrigger value="manual">Manual Workload Form ({fields.length})</TabsTrigger>
          </TabsList>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              resetAll();
              setShowAiReview(false);
              setIntakeError(null);
            }}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </Button>
        </div>

        <TabsContent value="ai" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-xl">Describe your LLM workload</CardTitle>
                  <CardDescription className="mt-1">
                    Tell us which models, volumes, and tasks you run. You&apos;ll review and edit
                    every extracted field before any cost math runs.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setDescription(EXAMPLE_DESCRIPTION)}
                >
                  <Wand2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Try example
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="workload-description">Plain-English description</Label>
                <Textarea
                  id="workload-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={MAX_CHARS}
                  rows={4}
                  placeholder={EXAMPLE_DESCRIPTION}
                  aria-describedby="char-counter"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span id="char-counter" className="font-mono tabular-nums">
                    {description.length} / {MAX_CHARS} chars
                  </span>
                  <button
                    type="button"
                    className="underline underline-offset-4 hover:text-foreground"
                    onClick={() => setActiveTab("manual")}
                  >
                    Skip to manual form &rarr;
                  </button>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleParsePlainEnglish}
                disabled={isParsing || description.trim().length < 10}
              >
                {isParsing ? "Parsing workload..." : "Parse my workload"}
              </Button>

              {isParsing && (
                <div className="space-y-2 pt-2" aria-live="polite">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-24 w-full" />
                </div>
              )}
            </CardContent>
          </Card>

          {showAiReview && (
            <div className="space-y-3">
              <Alert>
                <Sparkles className="h-4 w-4 text-primary" />
                <AlertTitle>Review &amp; edit extracted workload</AlertTitle>
                <AlertDescription>
                  {parseSummary ??
                    "Check the fields below—values marked Inferred were estimated from your description."}
                </AlertDescription>
              </Alert>
            </div>
          )}
        </TabsContent>

        <TabsContent value="manual" className="mt-0" />
      </Tabs>

      {intakeError && (
        <Alert variant="destructive" aria-live="polite">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>AI intake unavailable</AlertTitle>
          <AlertDescription>{intakeError}</AlertDescription>
        </Alert>
      )}

      {/* Multi-line Editable Form (shown in Manual mode OR after AI Review) */}
      {(activeTab === "manual" || showAiReview) && (
        <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Workload lines</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={fields.length >= 20}
              onClick={() => append(createDefaultLine(fields.length))}
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add workload line
            </Button>
          </div>

          {fields.map((field, index) => {
            const inferred = lines[index]?.inferred;
            const prefixVal = watchedLines[index]?.repeatedPrefixShare ?? 0;
            const batchVal = watchedLines[index]?.batchEligibleShare ?? 0;

            return (
              <Card key={field.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex-1">
                      <Label htmlFor={`label-${field.id}`} className="sr-only">
                        Workload {index + 1} name
                      </Label>
                      <Input
                        id={`label-${field.id}`}
                        {...form.register(`lines.${index}.label`)}
                        className="max-w-xs font-medium"
                        placeholder="e.g. Support Bot"
                      />
                    </div>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove workload line ${index + 1}`}
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="mr-1 h-4 w-4" aria-hidden="true" />
                        Remove
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Model Picker grouped by provider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <Label htmlFor={`model-${field.id}`}>Current model</Label>
                      <InferredBadge inferred={inferred?.modelId} />
                    </div>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.modelId`}
                      render={({ field: ctrl }) => (
                        <Select value={ctrl.value} onValueChange={ctrl.onChange}>
                          <SelectTrigger id={`model-${field.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PROVIDERS_ORDER.map((provider) => (
                              <SelectGroup key={provider}>
                                <SelectLabel>{PROVIDER_LABELS[provider]}</SelectLabel>
                                {MODELS.filter((m) => m.provider === provider).map((m) => (
                                  <SelectItem key={m.id} value={m.id}>
                                    {m.displayName} (${m.inputPricePer1M}/${m.outputPricePer1M})
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  {/* Task Type */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <Label htmlFor={`task-${field.id}`}>Task type</Label>
                      <InferredBadge inferred={inferred?.taskType} />
                    </div>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.taskType`}
                      render={({ field: ctrl }) => (
                        <Select
                          value={ctrl.value}
                          onValueChange={(v) => ctrl.onChange(v as TaskType)}
                        >
                          <SelectTrigger id={`task-${field.id}`}>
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
                      )}
                    />
                  </div>

                  {/* Quality Requirement */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5">
                        <Label htmlFor={`qual-${field.id}`}>Quality requirement</Label>
                        <FieldTooltip text="Controls which model tiers are eligible for downgrade and routing." />
                      </span>
                      <InferredBadge inferred={inferred?.qualityRequirement} />
                    </div>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.qualityRequirement`}
                      render={({ field: ctrl }) => (
                        <Select
                          value={ctrl.value}
                          onValueChange={(v) => ctrl.onChange(v as QualityRequirement)}
                        >
                          <SelectTrigger id={`qual-${field.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="must_stay_frontier">Must stay frontier</SelectItem>
                            <SelectItem value="good_enough">Good enough is fine</SelectItem>
                            <SelectItem value="cheapest_that_works">Cheapest that works</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  {/* Requests / Month */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <Label htmlFor={`req-${field.id}`}>Requests / month</Label>
                      <InferredBadge inferred={inferred?.requestsPerMonth} />
                    </div>
                    <Input
                      id={`req-${field.id}`}
                      type="number"
                      min={0}
                      className="font-mono tabular-nums"
                      {...form.register(`lines.${index}.requestsPerMonth`, { valueAsNumber: true })}
                    />
                  </div>

                  {/* Avg Input Tokens */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5">
                        <Label htmlFor={`in-${field.id}`}>Avg input tokens</Label>
                        <FieldTooltip text="Roughly 1 token ≈ 0.75 English words, including system prompt and context." />
                      </span>
                      <InferredBadge inferred={inferred?.avgInputTokens} />
                    </div>
                    <Input
                      id={`in-${field.id}`}
                      type="number"
                      min={0}
                      className="font-mono tabular-nums"
                      {...form.register(`lines.${index}.avgInputTokens`, { valueAsNumber: true })}
                    />
                  </div>

                  {/* Avg Output Tokens */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <Label htmlFor={`out-${field.id}`}>Avg output tokens</Label>
                      <InferredBadge inferred={inferred?.avgOutputTokens} />
                    </div>
                    <Input
                      id={`out-${field.id}`}
                      type="number"
                      min={0}
                      className="font-mono tabular-nums"
                      {...form.register(`lines.${index}.avgOutputTokens`, { valueAsNumber: true })}
                    />
                  </div>

                  {/* Repeated Prefix Share Slider */}
                  <div className="space-y-2 sm:col-span-1 lg:col-span-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5">
                        <Label htmlFor={`prefix-${field.id}`}>
                          Repeated prefix ({Math.round(prefixVal * 100)}%)
                        </Label>
                        <FieldTooltip text="Share of input tokens that stay identical across requests (system prompt, few-shot examples, shared docs) for prompt caching." />
                      </span>
                      <InferredBadge inferred={inferred?.repeatedPrefixShare} />
                    </div>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.repeatedPrefixShare`}
                      render={({ field: ctrl }) => (
                        <Slider
                          id={`prefix-${field.id}`}
                          aria-label="Repeated prefix percentage"
                          min={0}
                          max={100}
                          step={5}
                          value={[Math.round((ctrl.value ?? 0) * 100)]}
                          onValueChange={(vals) => {
                            const arr = Array.isArray(vals) ? vals : [vals];
                            ctrl.onChange((arr[0] ?? 0) / 100);
                          }}
                        />
                      )}
                    />
                  </div>

                  {/* Batch Eligible Share Slider */}
                  <div className="space-y-2 sm:col-span-1 lg:col-span-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5">
                        <Label htmlFor={`batch-${field.id}`}>
                          Batch-eligible traffic ({Math.round(batchVal * 100)}%)
                        </Label>
                        <FieldTooltip text="Share of requests that can wait up to 24 hours (e.g. nightly jobs, evaluations) for 50% async Batch API discounts." />
                      </span>
                      <InferredBadge inferred={inferred?.batchEligibleShare} />
                    </div>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.batchEligibleShare`}
                      render={({ field: ctrl }) => (
                        <Slider
                          id={`batch-${field.id}`}
                          aria-label="Batch eligible traffic percentage"
                          min={0}
                          max={100}
                          step={5}
                          value={[Math.round((ctrl.value ?? 0) * 100)]}
                          onValueChange={(vals) => {
                            const arr = Array.isArray(vals) ? vals : [vals];
                            ctrl.onChange((arr[0] ?? 0) / 100);
                          }}
                        />
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <div className="flex justify-end">
            <Button type="submit" size="lg">
              Calculate savings
            </Button>
          </div>
        </form>
      )}

      {analysisResult && (
        <ResultsView
          result={analysisResult}
          onLowSavingsNotifyClick={() => {
            setAlertOnlyMode(true);
            document.getElementById("save-report")?.scrollIntoView({ behavior: "smooth" });
          }}
          footerSlot={
            <SaveReportCard
              lines={watchedLines}
              alertOnlyMode={alertOnlyMode || analysisResult.isLowSavings}
              showMeterlineCta={analysisResult.showMeterlineCta}
            />
          }
        />
      )}
    </div>
  );
}
