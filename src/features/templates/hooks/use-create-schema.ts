"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { unwrapAction } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { createCustomSchema } from "../actions/create-custom-schema";
import type { CreateTemplateInput } from "../schemas/template-schema";
import type { ExtractionTemplateDto } from "../types/template.types";

export function useCreateSchema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateTemplateInput) =>
      unwrapAction(await createCustomSchema(input)),
    onSuccess: (schema: ExtractionTemplateDto) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.schemas.all });
      toast.success(`Template "${schema.name}" created.`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
