export type TemplateFieldType =
  | "string"
  | "number"
  | "boolean"
  | "date"
  | "string_array";

export type TemplateField = {
  key: string;
  label: string;
  description?: string;
  type: TemplateFieldType;
  required: boolean;
};

export type ExtractionTemplateDto = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  isSystem: boolean;
  jsonSchema: unknown;
  createdAt: string;
  updatedAt: string;
};
