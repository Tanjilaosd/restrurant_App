// Small helper functions used by API routes.

import { NextResponse } from "next/server";
import { ZodError } from "zod";

// Success response: JSON with { ...data }
export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

// Error response: JSON with { error: "message" }
export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// Pull the first error message out of a Zod validation error
export function zodErrorMessage(error: ZodError) {
  const first = error.issues[0];
  return first?.message || "Invalid input";
}

// Read the request body; return null if the JSON is malformed
export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
