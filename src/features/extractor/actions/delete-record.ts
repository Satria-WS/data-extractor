"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordIdSchema } from "../schemas/run-extraction-schema";
import type { ActionResponse } from "@/types/action-response";

export async function deleteRecord(
  input: unknown,
): Promise<ActionResponse> {
  const parsed = recordIdSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid record identifier.",
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: "You must be signed in to delete a record.",
    };
  }

  const result = await prisma.extractionRecord.deleteMany({
    where: {
      id: parsed.data.recordId,
      userId: session.user.id,
    },
  });

  if (result.count === 0) {
    return {
      success: false,
      message: "Record not found.",
    };
  }

  return {
    success: true,
    message: "Extraction record deleted.",
  };
}
