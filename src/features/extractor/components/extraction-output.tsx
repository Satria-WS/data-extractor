"use client";

import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { MetricBadge } from "@/components/shared/metric-badge";
import {
  downloadTextFile,
  formatCompactNumber,
  formatDate,
  formatLatency,
  formatPercent,
  slugify,
} from "@/lib/utils";
import type { ExtractionRecordDto } from "../types/extractor.types";
import {
  buildCsvExport,
  buildJsonExport,
} from "../services/export-formatter";
import { ActionRecommendations } from "./action-recommendations";
import { JsonViewer } from "./json-viewer";
import { StructuredTable } from "./structured-table";

export function ExtractionOutput({
  record,
}: {
  record: ExtractionRecordDto;
}) {
  const filename = slugify(record.title) || "extraction";
  const json = buildJsonExport(record);
  const csv = buildCsvExport(record);

  function downloadJson() {
    downloadTextFile(
      `${filename}.json`,
      json,
      "application/json;charset=utf-8",
    );
  }

  function downloadCsv() {
    downloadTextFile(`${filename}.csv`, csv, "text/csv;charset=utf-8");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-semibold tracking-tight">
              {record.title}
            </h2>
            <Badge
              variant={record.status === "SUCCESS" ? "secondary" : "destructive"}
              className="gap-1"
            >
              {record.status === "SUCCESS" ? (
                <CheckCircle2 className="size-3" />
              ) : (
                <AlertCircle className="size-3" />
              )}
              {record.status}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {record.schema.name} · {formatDate(record.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={downloadJson}
          >
            <FileJson className="size-4" />
            JSON
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={downloadCsv}
          >
            <FileSpreadsheet className="size-4" />
            CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <MetricBadge
          label="Confidence"
          value={formatPercent(record.confidenceScore)}
        />
        <MetricBadge label="Latency" value={formatLatency(record.latencyMs)} />
        <MetricBadge
          label="Tokens"
          value={formatCompactNumber(record.tokenUsage?.totalTokens)}
        />
        <MetricBadge label="Template" value={record.schema.name} />
      </div>

      <Tabs defaultValue="table">
        <TabsList>
          <TabsTrigger value="table">Structured table</TabsTrigger>
          <TabsTrigger value="json">Validated JSON</TabsTrigger>
        </TabsList>
        <TabsContent value="table" className="mt-4">
          <StructuredTable data={record.structuredData} />
        </TabsContent>
        <TabsContent value="json" className="mt-4">
          <JsonViewer value={record} filename={filename} />
        </TabsContent>
      </Tabs>

      <ActionRecommendations recommendations={record.recommendations} />

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Download className="size-3.5" />
        Exports include the validated structured data and the full action
        recommendations.
      </p>
    </div>
  );
}
