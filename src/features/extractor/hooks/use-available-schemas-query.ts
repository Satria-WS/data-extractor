"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { ExtractionSchemaSummary } from "../types/extractor.types";

/**
 * The extractor needs a read-only template list for its selector. It uses the
 * same `/api/schemas` contract as the templates feature, without importing
 * across feature boundaries.
 */
export function useAvailableSchemasQuery() {
  return useQuery({
    queryKey: queryKeys.schemas.list(),
    queryFn: () => apiFetch<ExtractionSchemaSummary[]>("/api/schemas"),
  });
}
