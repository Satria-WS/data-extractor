export class ExtractionEngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ExtractionEngineError";
  }
}

function stripUnsupportedSchemaKeys(schema: unknown): unknown {
  if (Array.isArray(schema)) {
    return schema.map(stripUnsupportedSchemaKeys);
  }

  if (schema && typeof schema === "object") {
    return Object.fromEntries(
      Object.entries(schema as Record<string, unknown>)
        .filter(([key]) => key !== "$schema")
        .map(([key, value]) => [key, stripUnsupportedSchemaKeys(value)]),
    );
  }

  return schema;
}

export function normalizeJsonSchema(schema: unknown) {
  return stripUnsupportedSchemaKeys(schema);
}

export function parseJsonResponse(text: string | undefined): unknown {
  if (!text?.trim()) {
    throw new ExtractionEngineError("Gemini returned an empty response.");
  }

  const normalized = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(normalized) as unknown;
  } catch {
    throw new ExtractionEngineError(
      "Gemini returned a response that was not valid JSON.",
    );
  }
}
