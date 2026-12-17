// Single menu item API:
// GET    /api/menu/[id] → one item
// PATCH  /api/menu/[id] → edit item / toggle available (admin only)
// DELETE /api/menu/[id] → delete item (admin only)

import { prisma } from "@/lib/prisma";
import { getApiAdmin } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { menuItemSchema } from "@/lib/validations";

// On edit, not every field has to be sent, so partial() makes them optional
const updateSchema = menuItemSchema.partial();

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/menu/[id]">
) {
  const { id } = await ctx.params;

  const item = await prisma.menuItem.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!item) {
    return errorResponse("Item not found", 404);
  }

  return ok({ item });
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/menu/[id]">
) {
  const admin = await getApiAdmin();
  if (!admin) {
    return errorResponse("Only admins can edit menu items", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("Item not found", 404);
  }

  const body = await readJson(request);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const data = parsed.data;

  // If the category is being changed, make sure the new one exists
  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return errorResponse("Category not found", 400);
    }
  }

  const item = await prisma.menuItem.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined
        ? { description: data.description || null }
        : {}),
      ...(data.price !== undefined ? { price: data.price } : {}),
      ...(data.imageUrl !== undefined
        ? { imageUrl: data.imageUrl || null }
        : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.available !== undefined ? { available: data.available } : {}),
    },
    include: { category: true },
  });

  return ok({ item });
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/menu/[id]">
) {
  const admin = await getApiAdmin();
  if (!admin) {
    return errorResponse("Only admins can delete menu items", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("Item not found", 404);
  }

  // If this item has already been ordered, it cannot be deleted
  // (that would break old orders). Tell the admin to hide it instead.
  const usedInOrders = await prisma.orderItem.count({
    where: { menuItemId: id },
  });
  if (usedInOrders > 0) {
    return errorResponse(
      "This item has already been ordered, so it can't be deleted. Hide it instead.",
      409
    );
  }

  await prisma.menuItem.delete({ where: { id } });
  return ok({ success: true });
}
