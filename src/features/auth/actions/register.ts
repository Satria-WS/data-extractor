"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { toFieldErrors } from "@/lib/zod-errors";
import type { ActionResponse } from "@/types/action-response";
import { registerSchema } from "../schemas/auth-schema";

export async function registerAction(
  _previousState: ActionResponse<{ redirectTo: string }>,
  formData: FormData,
): Promise<ActionResponse<{ redirectTo: string }>> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors: toFieldErrors(parsed.error),
    };
  }

  try {
    await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });

    return {
      success: true,
      message: "Account created successfully.",
      data: { redirectTo: "/workspace" },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const emailTaken = message.toLowerCase().includes("already");

    return {
      success: false,
      message: emailTaken
        ? "An account with this email already exists."
        : "Could not create your account. Please try again.",
    };
  }
}
