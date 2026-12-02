import { z } from "zod";
import { recommendationEnvelopeSchema } from "./recommendation-schema";

export const meetingExtractionSchema = z
  .object({
    meetingTitle: z.string().nullable(),
    date: z.string().nullable(),
    attendees: z.array(z.string()),
    keyDecisions: z.array(z.string()),
    discussionTopics: z.array(z.string()),
    blockers: z.array(z.string()),
  })
  .extend(recommendationEnvelopeSchema.shape);

export type MeetingExtraction = z.infer<typeof meetingExtractionSchema>;
