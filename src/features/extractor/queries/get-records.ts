import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type {
  ExtractionListFilters,
  ExtractionListResult,
} from "../types/extractor.types";
import { toExtractionRecordDto } from "./serializers";

const filtersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  schemaId: z.string().min(1).optional(),
  status: z.enum(["SUCCESS", "FAILED"]).optional(),
});

const recordInclude = {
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
} as const;

export async function getRecords(
  input: ExtractionListFilters = {},
): Promise<ExtractionListResult> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const filters = filtersSchema.parse(input);
  const where = {
    userId: session.user.id,
    ...(filters.schemaId ? { schemaId: filters.schemaId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.extractionRecord.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      include: recordInclude,
    }),
    prisma.extractionRecord.count({ where }),
  ]);

  return {
    items: items.map((record) => toExtractionRecordDto(record)),
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    totalPages: Math.ceil(total / filters.pageSize),
  };
}
