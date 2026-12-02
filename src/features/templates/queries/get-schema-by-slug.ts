import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { ExtractionTemplateDto } from "../types/template.types";
import { toTemplateDto } from "./serializers";

export async function getSchemaBySlug(
  slug: string,
): Promise<ExtractionTemplateDto | null> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const schema = await prisma.extractionSchema.findFirst({
    where: {
      slug,
      OR: [{ isSystem: true }, { userId: session.user.id }],
    },
  });

  return schema ? toTemplateDto(schema) : null;
}
