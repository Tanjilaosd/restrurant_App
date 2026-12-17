// একক অর্ডারের স্ট্যাটাস বদলানো API (শুধু অ্যাডমিন):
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
    return errorResponse("শুধু অ্যাডমিন অর্ডারের স্ট্যাটাস বদলাতে পারবেন", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("অর্ডারটি পাওয়া যায়নি", 404);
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
