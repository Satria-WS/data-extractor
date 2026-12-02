import { z } from "zod";
import { recommendationEnvelopeSchema } from "./recommendation-schema";

export const techSpecExtractionSchema = z
  .object({
    systemName: z.string().nullable(),
    architectureOverview: z.string().nullable(),
    functionalRequirements: z.array(z.string()),
    nonFunctionalRequirements: z.array(z.string()),
    techStack: z.array(z.string()),
    apiEndpoints: z.array(z.string()),
    risks: z.array(z.string()),
  })
  .extend(recommendationEnvelopeSchema.shape);

export type TechSpecExtraction = z.infer<typeof techSpecExtractionSchema>;
