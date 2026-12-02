import { z } from "zod";

export const templateFieldTypeSchema = z.enum([
  "string",
  "number",
  "boolean",
  "date",
  "string_array",
]);

export const templateFieldSchema = z.object({
  key: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z][a-zA-Z0-9_]*$/,
      "Field keys must start with a letter and contain only letters, numbers, and underscores.",
    ),
  label: z.string().trim().min(1).max(80),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  type: templateFieldTypeSchema,
  required: z.boolean(),
});

const reservedKeys = new Set(["recommendations", "confidenceScore"]);

export const createTemplateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Template name must be at least 2 characters.")
      .max(80, "Template name must be at most 80 characters."),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters.")
      .max(300, "Description must be at most 300 characters."),
    fields: z
      .array(templateFieldSchema)
      .min(1, "Add at least one field.")
      .max(20, "Custom templates support up to 20 fields."),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();

    value.fields.forEach((field, index) => {
      if (seen.has(field.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Field keys must be unique.",
          path: ["fields", index, "key"],
        });
      }

      if (reservedKeys.has(field.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "This field key is reserved by the extraction envelope.",
          path: ["fields", index, "key"],
        });
      }

      seen.add(field.key);
    });
  });

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
