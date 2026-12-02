import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const protectedPrefixes = ["/workspace", "/history", "/schemas"];
const authPaths = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthPath = authPaths.includes(pathname);

  if (!isProtected && !isAuthPath) {
    return NextResponse.next();
  }

  let session = null;

  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch {
    // If the session store is unavailable, treat the request as signed out.
    session = null;
  }

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPath && session) {
    return NextResponse.redirect(new URL("/workspace", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/workspace/:path*",
    "/history/:path*",
    "/schemas/:path*",
    "/login",
    "/register",
  ],
};
