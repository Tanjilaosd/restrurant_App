// Checks needed again and again in pages and API routes:
// "Is someone logged in?", "Are they an admin?"
// This file keeps those checks in one place.

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth";

// The currently logged-in user (null if nobody is logged in)
export async function getCurrentUser() {
  // Cache Components: wait for the actual request before reading the session/cookie,
  // otherwise Next.js tries to prerender it at build time and warns
  await connection();
  const session = await auth();
  return session?.user ?? null;
}

// For pages: redirect to /login if not logged in
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// For pages: redirect to / if the user is not an admin
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

// For API routes: null if not logged in (the route returns 401 itself)
export async function getApiUser() {
  const session = await auth();
  return session?.user ?? null;
}

// For API routes: null if not an admin (the route returns 403 itself)
export async function getApiAdmin() {
  const user = await getApiUser();
  return user?.role === "ADMIN" ? user : null;
}
