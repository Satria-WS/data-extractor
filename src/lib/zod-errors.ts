import { z } from "zod";

export function toFieldErrors(error: z.ZodError) {
  const flat = z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;

  return Object.fromEntries(
    Object.entries(flat)
      .filter(([, messages]) => messages && messages.length > 0)
      .map(([field, messages]) => [field, messages as string[]]),
  );
}
