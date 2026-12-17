// Next.js 16-এ আগের middleware.ts-এর নতুন নাম proxy.ts।
// এটি প্রতিটা request পেজে পৌঁছানোর আগেই চলে, তাই এখানে আগেই ঠিক করে দিই কে কোথায় যেতে পারবে।
//
// নোট: এখানে চেকটা "প্রাথমিক (optimistic)" — শুধু লগইন সেশন আছে কি না দেখে।
// আসল নিরাপত্তা চেক প্রতিটা admin পেজ (layout) আর API route-এও আবার হয়।

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const proxy = auth((request) => {
  const { pathname } = request.nextUrl;
  const user = request.auth?.user;

  const isAdminPage = pathname.startsWith("/admin");

  if (isAdminPage) {
    // লগইন না থাকলে → /login-এ পাঠাও, আর login-এর পরে যেখানে যেতে চেয়েছিল সেটা callbackUrl-এ রাখো
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // লগইন আছে কিন্তু অ্যাডমিন নয় → হোম পেজে ফেরত
    if (user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  // শুধু /admin দিয়ে শুরু হওয়া পেজগুলোতেই proxy চলবে
  matcher: ["/admin/:path*"],
};
