import type {
  ExtractionRecord,
  ExtractionSchema,
} from "@/generated/prisma/client";
import type { Recommendation } from "../schemas/recommendation-schema";
import type {
  ExtractionRecordDto,
  ExtractionSchemaSummary,
  TokenUsage,
} from "../types/extractor.types";

type RecordWithSchema = ExtractionRecord & {
  schema: Pick<
    ExtractionSchema,
    "id" | "name" | "slug" | "category" | "description" | "isSystem"
  >;
};

export function toExtractionSchemaSummary(
  schema: Pick<
    ExtractionSchema,
    "id" | "name" | "slug" | "category" | "description" | "isSystem"
  >,
): ExtractionSchemaSummary {
  return {
    id: schema.id,
    name: schema.name,
    slug: schema.slug,
    category: schema.category,
    description: schema.description,
    isSystem: schema.isSystem,
  };
}

export function toExtractionRecordDto(
  record: RecordWithSchema,
  options: { includeRawInput?: boolean } = {},
): ExtractionRecordDto {
  return {
    id: record.id,
    title: record.title,
    rawInput: options.includeRawInput ? record.rawInput : undefined,
    structuredData: record.structuredData as Record<string, unknown>,
    recommendations: Array.isArray(record.recommendations)
      ? (record.recommendations as unknown as Recommendation[])
      : [],
    confidenceScore: record.confidenceScore,
    latencyMs: record.latencyMs,
    tokenUsage: (record.tokenUsage as TokenUsage | null) ?? null,
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    schema: toExtractionSchemaSummary(record.schema),
  };
}
