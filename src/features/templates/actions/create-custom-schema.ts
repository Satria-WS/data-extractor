"use server";

import { Prisma } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { toFieldErrors } from "@/lib/zod-errors";
import type { ActionResponse } from "@/types/action-response";
import { buildCustomJsonSchema } from "../schemas/template-json-schema";
import { createTemplateSchema } from "../schemas/template-schema";
import type { ExtractionTemplateDto } from "../types/template.types";
import { toTemplateDto } from "../queries/serializers";

export async function createCustomSchema(
  input: unknown,
): Promise<ActionResponse<ExtractionTemplateDto>> {
  const parsed = createTemplateSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the template fields.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: "You must be signed in to create a template.",
    };
  }

  const slugBase = slugify(parsed.data.name) || "custom-template";
  const slug = `custom-${slugBase}-${crypto.randomUUID().slice(0, 8)}`;

  try {
    const schema = await prisma.extractionSchema.create({
      data: {
        userId: session.user.id,
        name: parsed.data.name,
        slug,
        category: "CUSTOM",
        description: parsed.data.description,
        jsonSchema: buildCustomJsonSchema(
          parsed.data.fields,
        ) as unknown as Prisma.InputJsonValue,
        isSystem: false,
      },
    });

    return {
      success: true,
      message: "Custom template created.",
      data: toTemplateDto(schema),
    };
  } catch (error) {
    console.error("Could not create custom schema:", error);

    return {
      success: false,
      message: "Could not create the template. Please try again.",
    };
  }
}
