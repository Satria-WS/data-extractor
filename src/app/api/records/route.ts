import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getRecords } from "@/features/extractor/queries/get-records";
import type { ActionResponse } from "@/types/action-response";
import type { ExtractionListResult } from "@/features/extractor/types/extractor.types";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json<ActionResponse>(
      { success: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const page = searchParams.get("page");
  const pageSize = searchParams.get("pageSize");
  const status = searchParams.get("status");

  try {
    const data = await getRecords({
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
      schemaId: searchParams.get("schemaId") ?? undefined,
      status:
        status === "SUCCESS" || status === "FAILED" ? status : undefined,
    });

    return NextResponse.json<ActionResponse<ExtractionListResult>>(
      {
        success: true,
        message: "Records loaded.",
        data,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Could not load records:", error);

    return NextResponse.json<ActionResponse>(
      { success: false, message: "Could not load extraction history." },
      { status: 500 },
    );
  }
}
