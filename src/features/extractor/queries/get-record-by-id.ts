import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { ExtractionRecordDto } from "../types/extractor.types";
import { toExtractionRecordDto } from "./serializers";

export async function getRecordById(
  recordId: string,
): Promise<ExtractionRecordDto | null> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const record = await prisma.extractionRecord.findFirst({
    where: {
      id: recordId,
      userId: session.user.id,
    },
    include: {
      schema: {
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          description: true,
          isSystem: true,
        },
      },
    },
  });

  if (!record) return null;

  return toExtractionRecordDto(record, { includeRawInput: true });
}
