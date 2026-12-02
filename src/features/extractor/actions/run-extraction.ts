"use server";

import { Prisma } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getExtractionSchemaForUser } from "../queries/get-extraction-schema";
import { toExtractionRecordDto } from "../queries/serializers";
import { getZodSchemaForExtraction } from "../schemas/registry";
import { runExtractionSchema } from "../schemas/run-extraction-schema";
import {
  ExtractionValidationError,
  extractStructuredData,
} from "../services/gemini-extractor";
import type { ExtractionRecordDto } from "../types/extractor.types";
import type { ActionResponse } from "@/types/action-response";
import type { Recommendation } from "../schemas/recommendation-schema";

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

function deriveTitle(
  data: Record<string, unknown>,
  fallback: string,
) {
  const candidates = [
    data.vendorName,
    data.meetingTitle,
    data.systemName,
    data.invoiceNumber,
  ];

  const value = candidates.find(
    (candidate) => typeof candidate === "string" && candidate.trim().length > 0,
  );

  return typeof value === "string" ? value.slice(0, 120) : fallback;
}

function getFailureMessage(error: unknown) {
  if (error instanceof ExtractionValidationError) {
    return "The model response did not match the template after one repair attempt. Try again with clearer input.";
  }

  if (error instanceof Error && error.message.includes("GEMINI_API_KEY")) {
    return "Gemini is not configured. Add GEMINI_API_KEY to your environment.";
  }

  if (
    error instanceof Error &&
    (error.message.includes("no longer available") ||
      error.message.includes("NOT_FOUND"))
  ) {
    return "The configured Gemini model is unavailable. Update GEMINI_MODEL in your environment.";
  }

  return "Extraction failed. Please try again.";
}

export async function runExtraction(
  input: unknown,
): Promise<ActionResponse<ExtractionRecordDto>> {
  const parsed = runExtractionSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the extraction input.",
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      success: false,
      message: "You must be signed in to run an extraction.",
    };
  }

  const template = await getExtractionSchemaForUser(
    parsed.data.schemaSlug,
    session.user.id,
  );

  if (!template) {
    return {
      success: false,
      message: "That extraction template is not available.",
    };
  }

  const startedAt = Date.now();
  const fallbackTitle = parsed.data.title?.trim() || "Untitled extraction";

  try {
    const zodSchema = getZodSchemaForExtraction(
      template.category,
      template.jsonSchema,
    );

    const result = await extractStructuredData<Record<string, unknown>>({
      rawInput: parsed.data.rawInput,
      category: template.category,
      jsonSchema: template.jsonSchema,
      zodSchema,
    });

    const {
      recommendations,
      confidenceScore,
      ...structuredData
    } = result.data as {
      recommendations: Recommendation[];
      confidenceScore: number;
      [key: string]: unknown;
    };

    const record = await prisma.extractionRecord.create({
      data: {
        userId: session.user.id,
        schemaId: template.id,
        title: parsed.data.title?.trim() || deriveTitle(result.data, fallbackTitle),
        rawInput: parsed.data.rawInput,
        structuredData: structuredData as Prisma.InputJsonValue,
        recommendations: recommendations as unknown as Prisma.InputJsonValue,
        confidenceScore,
        latencyMs: result.latencyMs,
        tokenUsage: result.tokenUsage as unknown as Prisma.InputJsonValue,
        status: "SUCCESS",
      },
      include: recordInclude,
    });

    return {
      success: true,
      message: result.repaired
        ? "Extraction completed after one automatic repair."
        : "Extraction completed.",
      data: toExtractionRecordDto(record),
    };
  } catch (error) {
    console.error("Extraction failed:", error);

    try {
      await prisma.extractionRecord.create({
        data: {
          userId: session.user.id,
          schemaId: template.id,
          title: fallbackTitle,
          rawInput: parsed.data.rawInput,
          structuredData: {},
          recommendations: [],
          confidenceScore: null,
          latencyMs: Date.now() - startedAt,
          tokenUsage: Prisma.DbNull,
          status: "FAILED",
        },
      });
    } catch (persistError) {
      console.error("Could not persist failed extraction:", persistError);
    }

    return {
      success: false,
      message: getFailureMessage(error),
    };
  }
}
