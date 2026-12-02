import type { ExtractionSchema } from "@/generated/prisma/client";
import type { ExtractionTemplateDto } from "../types/template.types";

export function toTemplateDto(
  schema: ExtractionSchema,
): ExtractionTemplateDto {
  return {
    id: schema.id,
    name: schema.name,
    slug: schema.slug,
    category: schema.category,
    description: schema.description,
    isSystem: schema.isSystem,
    jsonSchema: schema.jsonSchema as unknown,
    createdAt: schema.createdAt.toISOString(),
    updatedAt: schema.updatedAt.toISOString(),
  };
}
