import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { createCustomSchema } from "@/features/templates/actions/create-custom-schema";
import { getSchemas } from "@/features/templates/queries/get-schemas";
import type { ActionResponse } from "@/types/action-response";
import type { ExtractionTemplateDto } from "@/features/templates/types/template.types";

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

  try {
    const data = await getSchemas();

    return NextResponse.json<ActionResponse<ExtractionTemplateDto[]>>(
      {
        success: true,
        message: "Templates loaded.",
        data,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Could not load templates:", error);

    return NextResponse.json<ActionResponse>(
      { success: false, message: "Could not load extraction templates." },
      { status: 500 },
    );
  }
}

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

  const result = await createCustomSchema(body);

  return NextResponse.json<ActionResponse<ExtractionTemplateDto>>(result, {
    status: result.success ? 201 : 400,
  });
}
