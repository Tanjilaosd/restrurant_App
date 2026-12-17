// Change a booking's status (admin only):
// PATCH /api/bookings/[id]  { status: "PENDING" | "CONFIRMED" | "CANCELLED" }

import { prisma } from "@/lib/prisma";
import { getApiAdmin } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { updateBookingStatusSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/bookings/[id]">
) {
  const admin = await getApiAdmin();
  if (!admin) {
    return errorResponse("Only admins can change a booking's status", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("Booking not found", 404);
  }

  const body = await readJson(request);
  const parsed = updateBookingStatusSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const booking = await prisma.booking.update({
    where: { id },
    data: { status: parsed.data.status },
    include: { user: { select: { name: true, email: true } } },
  });

  return ok({ booking });
}
