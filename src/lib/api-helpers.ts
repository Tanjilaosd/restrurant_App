// API route-গুলোতে বারবার দরকারি ছোট helper ফাংশন।

import { NextResponse } from "next/server";
import { ZodError } from "zod";

// সফল response: { ...data } সহ JSON
export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

// ভুলের response: { error: "বাংলা মেসেজ" } সহ JSON
export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// Zod validation error হলে প্রথম ভুলের সহজ বাংলা মেসেজ বের করি
export function zodErrorMessage(error: ZodError) {
  const first = error.issues[0];
  return first?.message || "ইনপুট সঠিক নয়";
}

// body পড়া ও JSON ভুল হলে null রিটার্ন করা
export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
