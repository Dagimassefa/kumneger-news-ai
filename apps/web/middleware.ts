import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { EDITORIAL_SESSION_COOKIE } from "./src/lib/editorial-session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/editorial/login")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/editorial")) {
    const token = request.cookies.get(EDITORIAL_SESSION_COOKIE)?.value;

    if (!token) {
      return NextResponse.redirect(new URL("/editorial/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/editorial/:path*"]
};
