// একক খাবার API:
// GET    /api/menu/[id] → একটা খাবারের তথ্য
// PATCH  /api/menu/[id] → খাবার এডিট / available টগল (শুধু অ্যাডমিন)
// DELETE /api/menu/[id] → খাবার ডিলিট (শুধু অ্যাডমিন)

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiAdmin } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { menuItemSchema } from "@/lib/validations";

// এডিটের সময় সব ফিল্ড না-ও পাঠানো যায়, তাই partial()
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
    return errorResponse("খাবারটি পাওয়া যায়নি", 404);
  }

  return ok({ item });
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/menu/[id]">
) {
  const admin = await getApiAdmin();
  if (!admin) {
    return errorResponse("শুধু অ্যাডমিন খাবার এডিট করতে পারবেন", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("খাবারটি পাওয়া যায়নি", 404);
  }

  const body = await readJson(request);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const data = parsed.data;

  // categoryId বদলাতে চাইলে নতুন ক্যাটাগরিটা আছে কি না দেখি
  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return errorResponse("এই ক্যাটাগরি পাওয়া যায়নি", 400);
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
    return errorResponse("শুধু অ্যাডমিন খাবার ডিলিট করতে পারবেন", 403);
  }

  const { id } = await ctx.params;

  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) {
    return errorResponse("খাবারটি পাওয়া যায়নি", 404);
  }

  // কোনো অর্ডারে এই খাবার আগে থেকে থাকলে সেটা ডিলিট করা যাবে না
  // (পুরনো অর্ডারের হিসাব নষ্ট হবে)। তখন "available = false" করে লুকিয়ে ফেলতে বলি।
  const usedInOrders = await prisma.orderItem.count({
    where: { menuItemId: id },
  });
  if (usedInOrders > 0) {
    return errorResponse(
      "এই খাবার আগে অর্ডার হয়েছে, তাই ডিলিট করা যাবে না। বদলে 'লুকিয়ে ফেলুন' করুন।",
      409
    );
  }

  await prisma.menuItem.delete({ where: { id } });
  return ok({ success: true });
}
