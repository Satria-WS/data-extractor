"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { unwrapAction } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { deleteCustomSchema } from "../actions/delete-custom-schema";

export function useDeleteSchema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (schemaId: string) =>
      unwrapAction(await deleteCustomSchema({ schemaId })),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.schemas.all });
      toast.success("Template deleted.");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
