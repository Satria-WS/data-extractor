import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function getExtractionSchemaForUser(
  slug: string,
  userId: string,
) {
  const session = await getSession();

  if (!session || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  return prisma.extractionSchema.findFirst({
    where: {
      slug,
      OR: [{ isSystem: true }, { userId }],
    },
  });
}
