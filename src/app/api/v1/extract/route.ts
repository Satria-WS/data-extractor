import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { runExtraction } from "@/features/extractor/actions/run-extraction";
import type { ActionResponse } from "@/types/action-response";
import type { ExtractionRecordDto } from "@/features/extractor/types/extractor.types";

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json<ActionResponse>(
      { success: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ActionResponse>(
      { success: false, message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const result = await runExtraction(body);

  return NextResponse.json<ActionResponse<ExtractionRecordDto>>(result, {
    status: result.success ? 200 : 400,
  });
}
