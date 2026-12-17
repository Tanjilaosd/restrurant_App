// বুকিং API:
// POST /api/bookings → নতুন টেবিল বুকিং (লগইন করা যেকোনো ইউজার)
// GET  /api/bookings → customer: নিজের বুকিং; admin: সব বুকিং

import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { createBookingSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("বুকিং করতে আগে লগইন করুন", 401);
  }

  const body = await readJson(request);
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const { date, time, guests } = parsed.data;

  // আজকের তারিখের আগের তারিখে বুকিং নেব না
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  if (date < today) {
    return errorResponse("আগের তারিখে বুকিং দেওয়া যাবে না", 400);
  }

  const booking = await prisma.booking.create({
    data: {
      userId: user.id,
      date: new Date(`${date}T00:00:00.000Z`), // শুধু তারিখ রাখি
      time,
      guests,
    },
  });

  return ok({ booking }, 201);
}

export async function GET() {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("বুকিং দেখতে আগে লগইন করুন", 401);
  }

  const isAdmin = user.role === "ADMIN";

  const bookings = await prisma.booking.findMany({
    // অ্যাডমিন সব বুকিং দেখবে, customer শুধু নিজের
    where: isAdmin ? {} : { userId: user.id },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return ok({ bookings });
}
