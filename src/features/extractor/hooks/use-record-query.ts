"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { ExtractionRecordDto } from "../types/extractor.types";

export function useRecordQuery(recordId: string) {
  return useQuery({
    queryKey: queryKeys.records.detail(recordId),
    queryFn: () =>
      apiFetch<ExtractionRecordDto>(`/api/records/${recordId}`),
    enabled: Boolean(recordId),
  });
}
