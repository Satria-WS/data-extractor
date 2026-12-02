"use client";

import { useState } from "react";
import {
  AlertCircle,
  FileCode2,
  Loader2,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { sampleInputs } from "../data/sample-inputs";
import { useAvailableSchemasQuery } from "../hooks/use-available-schemas-query";
import { useRunExtraction } from "../hooks/use-run-extraction";
import { ExtractionOutput } from "./extraction-output";
import { SchemaSelector } from "./schema-selector";

const sampleIcons = {
  invoice: Receipt,
  meeting: Users,
  "tech-spec": FileCode2,
} as const;

export function ExtractionWorkbench() {
  const [rawInput, setRawInput] = useState("");
  const [title, setTitle] = useState("");
  const [schemaSlug, setSchemaSlug] = useState("");
  const schemasQuery = useAvailableSchemasQuery();
  const mutation = useRunExtraction();

  const schemas = schemasQuery.data ?? [];
  const activeSlug = schemaSlug || schemas[0]?.slug || "";
  const selectedSchema = schemas.find((schema) => schema.slug === activeSlug);

  function loadSample(sample: (typeof sampleInputs)[number]) {
    setRawInput(sample.content);
    setTitle(sample.label);
    setSchemaSlug(sample.schemaSlug);
    toast.success(`Loaded ${sample.label.toLowerCase()} sample.`);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeSlug) {
      toast.error("Choose an extraction template first.");
      return;
    }

    if (rawInput.trim().length < 20) {
      toast.error("Add at least 20 characters of source text.");
      return;
    }

    mutation.mutate({
      rawInput,
      schemaSlug: activeSlug,
      title,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Sparkles className="size-3" />
            Gemini structured output
          </Badge>
          <Badge variant="outline" className="gap-1">
            <ShieldCheck className="size-3" />
            Zod validated
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Wand2 className="size-3" />
            One repair turn
          </Badge>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Extraction workspace
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Paste an invoice, meeting transcript, technical spec, or your own
          custom source. Structura AI returns validated JSON, a clean table,
          and prioritized next actions.
        </p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <Card className="xl:sticky xl:top-6">
          <CardHeader>
            <CardTitle className="text-base">Source input</CardTitle>
            <CardDescription>
              Choose a template, then paste or load messy text.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label>Extraction template</Label>
                <SchemaSelector
                  value={activeSlug}
                  onChange={setSchemaSlug}
                  disabled={mutation.isPending}
                />
                {selectedSchema ? (
                  <p className="text-xs text-muted-foreground">
                    {selectedSchema.description}
                  </p>
                ) : null}
                {schemasQuery.isError ? (
                  <p className="text-sm text-destructive">
                    Could not load templates. Refresh the page.
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="title">Title (optional)</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="March vendor invoice"
                  maxLength={120}
                  disabled={mutation.isPending}
                />
              </div>

              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="raw-input">Raw source text</Label>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {rawInput.length.toLocaleString()} / 50,000
                  </span>
                </div>
                <Textarea
                  id="raw-input"
                  value={rawInput}
                  onChange={(event) => setRawInput(event.target.value)}
                  placeholder="Paste an invoice, meeting notes, or technical specification…"
                  className="min-h-64 resize-y font-mono text-xs leading-relaxed"
                  maxLength={50_000}
                  disabled={mutation.isPending}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {sampleInputs.map((sample) => {
                  const Icon = sampleIcons[sample.id];
                  return (
                    <Button
                      key={sample.id}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => loadSample(sample)}
                      disabled={mutation.isPending}
                      title={sample.description}
                    >
                      <Icon className="size-3.5" />
                      {sample.label}
                    </Button>
                  );
                })}
              </div>

              <Separator />

              {mutation.isError ? (
                <Alert variant="destructive">
                  <AlertCircle />
                  <AlertDescription>{mutation.error.message}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                type="submit"
                className="w-full"
                disabled={mutation.isPending || !activeSlug}
              >
                {mutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {mutation.isPending ? "Extracting…" : "Run extraction"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                The source is sent to Gemini with temperature 0.1. Missing
                values are returned as null, never invented.
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="min-w-0">
          {mutation.data ? (
            <ExtractionOutput record={mutation.data} />
          ) : (
            <EmptyState
              icon={<Sparkles className="size-5" />}
              title="Your validated output will appear here"
              description="Load a sample or paste your own text, choose a template, and run an extraction. You can inspect the table, copy the JSON, export CSV, and review prioritized actions."
              className="min-h-[420px]"
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => loadSample(sampleInputs[0])}
                >
                  <Receipt className="size-4" />
                  Try the invoice sample
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
