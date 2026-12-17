// Bookings API:
// POST /api/bookings → new table booking (any logged-in user)
// GET  /api/bookings → customer: own bookings; admin: all bookings

import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { createBookingSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("Please log in before booking a table", 401);
  }

  const body = await readJson(request);
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const { date, time, guests } = parsed.data;

  // Don't accept bookings for dates in the past
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  if (date < today) {
    return errorResponse("You cannot book a date in the past", 400);
  }

  const booking = await prisma.booking.create({
    data: {
      userId: user.id,
      date: new Date(`${date}T00:00:00.000Z`), // store the date only
      time,
      guests,
    },
  });

  return ok({ booking }, 201);
}

export async function GET() {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("Please log in to view bookings", 401);
  }

  const isAdmin = user.role === "ADMIN";

  const bookings = await prisma.booking.findMany({
    // Admins see all bookings; customers only their own
    where: isAdmin ? {} : { userId: user.id },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return ok({ bookings });
}
