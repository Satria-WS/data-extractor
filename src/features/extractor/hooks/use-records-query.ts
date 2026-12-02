"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  ExtractionListFilters,
  ExtractionListResult,
} from "../types/extractor.types";

export function useRecordsQuery(filters: ExtractionListFilters = {}) {
  const params = new URLSearchParams();

  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  if (filters.schemaId) params.set("schemaId", filters.schemaId);
  if (filters.status) params.set("status", filters.status);

  return useQuery({
    queryKey: queryKeys.records.list(filters as Record<string, unknown>),
    queryFn: () =>
      apiFetch<ExtractionListResult>(`/api/records?${params.toString()}`),
    placeholderData: keepPreviousData,
  });
}
