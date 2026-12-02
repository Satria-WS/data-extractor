"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { unwrapAction } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { runExtraction } from "../actions/run-extraction";
import type { RunExtractionInput } from "../schemas/run-extraction-schema";
import type { ExtractionRecordDto } from "../types/extractor.types";

export function useRunExtraction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RunExtractionInput) =>
      unwrapAction(await runExtraction(input)),
    onSuccess: (record: ExtractionRecordDto) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.records.all });
      toast.success(
        record.status === "SUCCESS"
          ? "Extraction saved."
          : "Extraction failed and was logged.",
      );
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
