import { z } from "zod";

export const recommendationPrioritySchema = z.enum([
  "HIGH",
  "MEDIUM",
  "LOW",
]);

export const recommendationSchema = z.object({
  priority: recommendationPrioritySchema,
  action: z.string().min(1),
  rationale: z.string().min(1),
  suggestedOwner: z.string().nullable(),
});

export const recommendationEnvelopeSchema = z.object({
  recommendations: z.array(recommendationSchema),
  confidenceScore: z.number().min(0).max(1),
});

export type Recommendation = z.infer<typeof recommendationSchema>;
export type RecommendationEnvelope = z.infer<
  typeof recommendationEnvelopeSchema
>;
