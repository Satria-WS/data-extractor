"use server";

import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { ActionResponse } from "@/types/action-response";

const deleteSchema = z.object({
  schemaId: z.string().min(1),
});

export async function deleteCustomSchema(
  input: unknown,
): Promise<ActionResponse> {
  const parsed = deleteSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid template identifier.",
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: "You must be signed in to delete a template.",
    };
  }

  try {
    const result = await prisma.extractionSchema.deleteMany({
      where: {
        id: parsed.data.schemaId,
        userId: session.user.id,
        isSystem: false,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Template not found or it is a read-only system preset.",
      };
    }

    return {
      success: true,
      message: "Template deleted.",
    };
  } catch (error) {
    console.error("Could not delete custom schema:", error);

    return {
      success: false,
      message:
        "This template is referenced by saved extraction history and cannot be deleted.",
    };
  }
}
