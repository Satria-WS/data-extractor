import type { ActionResponse } from "@/types/action-response";

export async function apiFetch<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as
    | ActionResponse<T>
    | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message ?? "The request failed.");
  }

  return payload.data as T;
}

export function unwrapAction<T>(result: ActionResponse<T>): T {
  if (!result.success) {
    throw new Error(result.message);
  }

  return result.data as T;
}
