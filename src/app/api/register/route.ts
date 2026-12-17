// Registration API: creates a new customer.
// POST /api/register  { name, email, password }
// Role is always CUSTOMER — nobody can make themselves an admin.

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(request: Request) {
  const body = await readJson(request);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const { name, email, password } = parsed.data;

  // Don't create a new account if the email already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return errorResponse("An account with this email already exists", 409);
  }

  // Never store plain-text passwords — hash them with bcrypt
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: "CUSTOMER", // always a regular customer
    },
    select: { id: true, name: true, email: true },
  });

  return ok({ user }, 201);
}
