// In Next.js 16, the old middleware.ts is now called proxy.ts.
// It runs before every request reaches a page, so we decide access here first.
//
// Note: this is an "optimistic" check — it only looks at whether a session exists.
// The real security checks also run in each admin page (layout) and API route.

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const proxy = auth((request) => {
  const { pathname } = request.nextUrl;
  const user = request.auth?.user;

  const isAdminPage = pathname.startsWith("/admin");

  if (isAdminPage) {
    // Not logged in → send to /login and remember where they wanted to go
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Logged in but not an admin → back to home
    if (user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  // Run the proxy only on pages under /admin
  matcher: ["/admin/:path*"],
};
