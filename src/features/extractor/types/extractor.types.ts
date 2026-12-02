import type { Recommendation } from "../schemas/recommendation-schema";

export type ExtractionStatus = "SUCCESS" | "FAILED";

export type TokenUsage = {
  promptTokens: number;
  candidatesTokens: number;
  totalTokens: number;
};

export type ExtractionSchemaSummary = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  isSystem: boolean;
};

export type ExtractionRecordDto = {
  id: string;
  title: string;
  rawInput?: string;
  structuredData: Record<string, unknown>;
  recommendations: Recommendation[];
  confidenceScore: number | null;
  latencyMs: number;
  tokenUsage: TokenUsage | null;
  status: string;
  createdAt: string;
  schema: ExtractionSchemaSummary;
};

export type ExtractionListFilters = {
  page?: number;
  pageSize?: number;
  schemaId?: string;
  status?: ExtractionStatus;
};

export type ExtractionListResult = {
  items: ExtractionRecordDto[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type ExtractionEngineResult<T> = {
  data: T;
  latencyMs: number;
  tokenUsage: TokenUsage;
  repaired: boolean;
};
