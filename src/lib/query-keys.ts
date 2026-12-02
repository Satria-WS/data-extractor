const recordsRoot = ["records"] as const;
const schemasRoot = ["schemas"] as const;

export const queryKeys = {
  records: {
    all: recordsRoot,
    lists: () => [...recordsRoot, "list"] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...recordsRoot, "list", filters] as const,
    details: () => [...recordsRoot, "detail"] as const,
    detail: (recordId: string) => [...recordsRoot, "detail", recordId] as const,
  },
  schemas: {
    all: schemasRoot,
    lists: () => [...schemasRoot, "list"] as const,
    list: () => [...schemasRoot, "list"] as const,
    details: () => [...schemasRoot, "detail"] as const,
    detail: (schemaId: string) => [...schemasRoot, "detail", schemaId] as const,
  },
} as const;
