import { z } from "zod";

export const runExtractionSchema = z.object({
  rawInput: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters of source text.")
    .max(50_000, "Source text must be 50,000 characters or fewer."),
  schemaSlug: z.string().min(1, "Choose an extraction template."),
  title: z
    .string()
    .trim()
    .max(120, "Title must be 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export const recordIdSchema = z.object({
  recordId: z.string().min(1),
});

export type RunExtractionInput = z.infer<typeof runExtractionSchema>;
