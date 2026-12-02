import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { ExtractionTemplateDto } from "../types/template.types";
import { toTemplateDto } from "./serializers";

export async function getSchemas(): Promise<ExtractionTemplateDto[]> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const schemas = await prisma.extractionSchema.findMany({
    where: {
      OR: [{ isSystem: true }, { userId: session.user.id }],
    },
    orderBy: [{ isSystem: "desc" }, { createdAt: "asc" }],
  });

  return schemas.map(toTemplateDto);
}
