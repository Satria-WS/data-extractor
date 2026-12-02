import { z } from "zod";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";
import type { TokenUsage } from "../types/extractor.types";
import { normalizeJsonSchema } from "./json-schema";

export type RepairJsonInput = {
  rawInput: string;
  jsonSchema: unknown;
  invalidOutput: unknown;
  issues: z.ZodIssue[];
  category: string;
};

/**
 * A single corrective turn. Kept as a separate service so the extraction
 * pipeline can be tested and swapped without changing the primary call.
 */
export async function repairJsonOutput({
  rawInput,
  jsonSchema,
  invalidOutput,
  issues,
  category,
}: RepairJsonInput): Promise<{ text: string; usage: TokenUsage }> {
  const client = getGeminiClient();

  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Schema category: ${category}

The previous extraction failed validation. Correct it using the original source only.

Original source:
<<<BEGIN_INPUT>>>
${rawInput}
<<<END_INPUT>>>

Invalid output:
${JSON.stringify(invalidOutput).slice(0, 12_000)}

Validation issues:
${issues
  .map(
    (issue) =>
      `${issue.path.length ? issue.path.join(".") : "(root)"}: ${issue.message}`,
  )
  .join("\n")}

Return only the corrected JSON object.`,
    config: {
      systemInstruction:
        "You are Structura AI's JSON repair step. Return only valid JSON matching the provided schema. Never invent missing values; use null where allowed.",
      responseMimeType: "application/json",
      responseJsonSchema: normalizeJsonSchema(jsonSchema),
      temperature: 0.1,
      maxOutputTokens: 8192,
    },
  });

  return {
    text: response.text ?? "",
    usage: {
      promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
      candidatesTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
      totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
    },
  };
}
