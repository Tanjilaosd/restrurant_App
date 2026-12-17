// Change an order's status (admin only):
// PATCH /api/orders/[id]  { status: "PENDING" | "PREPARING" | "DELIVERED" }

import { prisma } from "@/lib/prisma";
import { getApiAdmin } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { updateOrderStatusSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/orders/[id]">
) {
  const admin = await getApiAdmin();
  if (!admin) {
    return errorResponse("Only admins can change an order's status", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("Order not found", 404);
  }

  const body = await readJson(request);
  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const order = await prisma.order.update({
    where: { id },
    data: { status: parsed.data.status },
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { menuItem: true } },
    },
  });

  return ok({ order });
}
