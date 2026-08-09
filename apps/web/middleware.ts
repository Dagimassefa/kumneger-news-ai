import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { EDITORIAL_SESSION_COOKIE } from "./src/lib/editorial-session";
import { createReaderKey, READER_KEY_COOKIE } from "./src/lib/reader/reader-session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  if (!request.cookies.get(READER_KEY_COOKIE)?.value) {
    response.cookies.set(READER_KEY_COOKIE, createReaderKey(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365
    });
  }

  if (pathname.startsWith("/editorial/login")) {
    return response;
  }

  if (pathname.startsWith("/editorial")) {
    const token = request.cookies.get(EDITORIAL_SESSION_COOKIE)?.value;

    if (!token) {
      return NextResponse.redirect(new URL("/editorial/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/", "/stories/:path*", "/subscribe/:path*", "/membership/:path*", "/editorial/:path*"]
};
