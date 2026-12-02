"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types/action-response";

export async function logoutAction(): Promise<ActionResponse> {
  try {
    await auth.api.signOut({
      headers: await headers(),
    });
  } catch {
    // Clearing the local session is still safe if the server session expired.
  }

  return {
    success: true,
    message: "Signed out successfully.",
  };
}
