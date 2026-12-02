import type { ExtractionRecordDto } from "../types/extractor.types";
import { sanitizeCsvCell } from "@/lib/utils";

export function buildJsonExport(record: ExtractionRecordDto) {
  return JSON.stringify(
    {
      id: record.id,
      title: record.title,
      template: record.schema,
      status: record.status,
      confidenceScore: record.confidenceScore,
      latencyMs: record.latencyMs,
      tokenUsage: record.tokenUsage,
      createdAt: record.createdAt,
      structuredData: record.structuredData,
      recommendations: record.recommendations,
    },
    null,
    2,
  );
}

export function buildCsvExport(record: ExtractionRecordDto) {
  const rows: string[] = [
    ["Section", "Field", "Value"].map(sanitizeCsvCell).join(","),
  ];

  for (const [key, value] of Object.entries(record.structuredData)) {
    rows.push(
      ["data", key, value]
        .map(sanitizeCsvCell)
        .join(","),
    );
  }

  record.recommendations.forEach((recommendation, index) => {
    rows.push(
      [
        "recommendation",
        `priority_${index + 1}`,
        recommendation.priority,
      ]
        .map(sanitizeCsvCell)
        .join(","),
    );
    rows.push(
      ["recommendation", `action_${index + 1}`, recommendation.action]
        .map(sanitizeCsvCell)
        .join(","),
    );
    rows.push(
      [
        "recommendation",
        `rationale_${index + 1}`,
        recommendation.rationale,
      ]
        .map(sanitizeCsvCell)
        .join(","),
    );
    rows.push(
      [
        "recommendation",
        `owner_${index + 1}`,
        recommendation.suggestedOwner ?? "unassigned",
      ]
        .map(sanitizeCsvCell)
        .join(","),
    );
  });

  return rows.join("\r\n");
}
