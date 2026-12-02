"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { toFieldErrors } from "@/lib/zod-errors";
import type { ActionResponse } from "@/types/action-response";
import { loginSchema } from "../schemas/auth-schema";

export async function loginAction(
  _previousState: ActionResponse<{ redirectTo: string }>,
  formData: FormData,
): Promise<ActionResponse<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors: toFieldErrors(parsed.error),
    };
  }

  try {
    await auth.api.signInEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });

    return {
      success: true,
      message: "Signed in successfully.",
      data: { redirectTo: "/workspace" },
    };
  } catch {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }
}
