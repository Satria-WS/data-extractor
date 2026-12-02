import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { deleteRecord } from "@/features/extractor/actions/delete-record";
import { getRecordById } from "@/features/extractor/queries/get-record-by-id";
import type { ActionResponse } from "@/types/action-response";
import type { ExtractionRecordDto } from "@/features/extractor/types/extractor.types";

type RouteContext = {
  params: Promise<{ recordId: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json<ActionResponse>(
      { success: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  const { recordId } = await context.params;

  try {
    const record = await getRecordById(recordId);

    if (!record) {
      return NextResponse.json<ActionResponse>(
        { success: false, message: "Record not found." },
        { status: 404 },
      );
    }

    return NextResponse.json<ActionResponse<ExtractionRecordDto>>(
      {
        success: true,
        message: "Record loaded.",
        data: record,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Could not load record:", error);

    return NextResponse.json<ActionResponse>(
      { success: false, message: "Could not load the record." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json<ActionResponse>(
      { success: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  const { recordId } = await context.params;
  const result = await deleteRecord({ recordId });

  return NextResponse.json<ActionResponse>(result, {
    status: result.success ? 200 : 404,
  });
}
