// পেজ ও API route-এ বারবার দরকার হয়: "কেউ লগইন করা আছে কি?", "সে কি অ্যাডমিন?"
// এই ফাইল সেই ছোট ছোট চেকগুলো এক জায়গায় রাখে।

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth";

// এখনকার লগইন করা ইউজার (না থাকলে null)
export async function getCurrentUser() {
  // Cache Components: সেশন/cookie পড়ার আগে request-এর জন্য অপেক্ষা করি,
  // নইলে Next.js এটাকে build-এর সময় prerender করতে চেয়ে সতর্কতা দেয়
  await connection();
  const session = await auth();
  return session?.user ?? null;
}

// পেজের জন্য: লগইন না থাকলে /login-এ পাঠিয়ে দেয়
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// পেজের জন্য: অ্যাডমিন না হলে /login-এ পাঠিয়ে দেয়
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

// API route-এর জন্য: লগইন না থাকলে null (route নিজে 401 রিটার্ন করবে)
export async function getApiUser() {
  const session = await auth();
  return session?.user ?? null;
}

// API route-এর জন্য: অ্যাডমিন না হলে null (route নিজে 403 রিটার্ন করবে)
export async function getApiAdmin() {
  const user = await getApiUser();
  return user?.role === "ADMIN" ? user : null;
}
