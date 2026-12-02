import type { TemplateField } from "../types/template.types";

const nullable = (schema: Record<string, unknown>) => ({
  anyOf: [schema, { type: "null" }],
});

function fieldToJsonSchema(field: TemplateField) {
  const description = field.description || field.label;

  switch (field.type) {
    case "number":
      return nullable({ type: "number", description });
    case "boolean":
      return nullable({ type: "boolean", description });
    case "date":
      return nullable({ type: "string", format: "date", description });
    case "string_array":
      return {
        type: "array",
        description,
        items: { type: "string" },
      };
    case "string":
    default:
      return nullable({ type: "string", description });
  }
}

const recommendationSchema = {
  type: "object",
  properties: {
    priority: { type: "string", enum: ["HIGH", "MEDIUM", "LOW"] },
    action: { type: "string" },
    rationale: { type: "string" },
    suggestedOwner: {
      anyOf: [{ type: "string" }, { type: "null" }],
    },
  },
  required: ["priority", "action", "rationale", "suggestedOwner"],
  additionalProperties: false,
};

export function buildCustomJsonSchema(fields: TemplateField[]) {
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const field of fields) {
    properties[field.key] = fieldToJsonSchema(field);
    if (field.required) required.push(field.key);
  }

  properties.recommendations = {
    type: "array",
    items: recommendationSchema,
  };
  properties.confidenceScore = {
    type: "number",
    minimum: 0,
    maximum: 1,
  };

  return {
    type: "object",
    properties,
    required: [...required, "recommendations", "confidenceScore"],
    additionalProperties: false,
  };
}
