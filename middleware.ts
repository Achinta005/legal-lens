import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/organization", "/contracts", "/cross-query"];
const AUTH_PREFIXES = ["/auth/login", "/auth/register"];

// Name of the httpOnly refresh-token cookie set by the NestJS backend on login.
// Update this if the backend cookie name differs (see auth.controller.ts / Set-Cookie).
const REFRESH_COOKIE_NAME = "legallens_refresh_token";

export function middleware(request: NextRequest) {
  // Let client-side AuthProvider and router handling manage protected navigation
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/organization/:path*",
    "/contracts/:path*",
    "/cross-query/:path*",
    "/auth/login",
    "/auth/register",
  ],
};
