import { z } from "zod";
import { invoiceExtractionSchema } from "./invoice-schema";
import { meetingExtractionSchema } from "./meeting-schema";
import { techSpecExtractionSchema } from "./tech-spec-schema";

export const extractionCategorySchema = [
  "INVOICE",
  "MEETING_NOTES",
  "TECH_SPEC",
  "CUSTOM",
] as const;

export type ExtractionCategory = (typeof extractionCategorySchema)[number];

export const builtInExtractionSchemas = {
  INVOICE: invoiceExtractionSchema,
  MEETING_NOTES: meetingExtractionSchema,
  TECH_SPEC: techSpecExtractionSchema,
} as const;

export type BuiltInExtractionCategory = keyof typeof builtInExtractionSchemas;

export function isBuiltInCategory(
  category: string,
): category is BuiltInExtractionCategory {
  return category in builtInExtractionSchemas;
}

export function getBuiltInZodSchema(
  category: string,
): z.ZodType | null {
  if (!isBuiltInCategory(category)) return null;
  return builtInExtractionSchemas[category];
}

export function getZodSchemaForExtraction(
  category: string,
  jsonSchema: unknown,
): z.ZodType {
  const builtIn = getBuiltInZodSchema(category);

  if (builtIn) return builtIn;

  return z.fromJSONSchema(
    jsonSchema as Parameters<typeof z.fromJSONSchema>[0],
  );
}
