"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { ExtractionTemplateDto } from "../types/template.types";

export function useSchemasQuery() {
  return useQuery({
    queryKey: queryKeys.schemas.list(),
    queryFn: () => apiFetch<ExtractionTemplateDto[]>("/api/schemas"),
  });
}
