// রেজিস্ট্রেশন API: নতুন customer তৈরি করে।
// POST /api/register  { name, email, password }
// সবসময় role = CUSTOMER — কেউ নিজেকে অ্যাডমিন বানাতে পারবে না।

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";

const registerSchema = z.object({
  name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে"),
  email: z.string().trim().toLowerCase().email("সঠিক ইমেইল লিখুন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
});

export async function POST(request: Request) {
  const body = await readJson(request);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const { name, email, password } = parsed.data;

  // ইমেইল আগে থেকে থাকলে নতুন অ্যাকাউন্ট বানাব না
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return errorResponse("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে", 409);
  }

  // পাসওয়ার্ড কখনো প্লেইন টেক্সটে সেভ নয় — bcrypt দিয়ে hash করি
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: "CUSTOMER", // সবসময় সাধারণ কাস্টমার
    },
    select: { id: true, name: true, email: true },
  });

  return ok({ user }, 201);
}
