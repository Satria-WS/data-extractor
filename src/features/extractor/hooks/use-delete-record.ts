"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { unwrapAction } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { deleteRecord } from "../actions/delete-record";
import type { ExtractionListResult } from "../types/extractor.types";

export function useDeleteRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recordId: string) =>
      unwrapAction(await deleteRecord({ recordId })),
    onMutate: async (recordId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.records.all });
      const previous = queryClient.getQueriesData<ExtractionListResult>({
        queryKey: queryKeys.records.all,
      });

      queryClient.setQueriesData<ExtractionListResult>(
        { queryKey: queryKeys.records.all },
        (current) => {
          if (!current) return current;

          return {
            ...current,
            items: current.items.filter((item) => item.id !== recordId),
            total: Math.max(0, current.total - 1),
          };
        },
      );

      return { previous };
    },
    onError: (error: Error, _recordId, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      toast.error(error.message);
    },
    onSuccess: () => {
      toast.success("Extraction record deleted.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.records.all });
    },
  });
}
