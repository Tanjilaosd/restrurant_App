// Menu API:
// GET  /api/menu?category=Rice → all available items (optionally filtered by category)
// POST /api/menu               → add a new item (admin only)

import { prisma } from "@/lib/prisma";
import { getApiAdmin } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { menuItemSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const items = await prisma.menuItem.findMany({
    where: {
      available: true,
      ...(category ? { category: { name: category } } : {}),
    },
    include: { category: true },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
  });

  return ok({ items });
}

export async function POST(request: Request) {
  // Only admins can add menu items
  const admin = await getApiAdmin();
  if (!admin) {
    return errorResponse("Only admins can add menu items", 403);
  }

  const body = await readJson(request);
  const parsed = menuItemSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  const data = parsed.data;

  // Make sure the category really exists
  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
  });
  if (!category) {
    return errorResponse("Category not found", 400);
  }

  const item = await prisma.menuItem.create({
    data: {
      name: data.name,
      description: data.description || null,
      price: data.price,
      imageUrl: data.imageUrl || null,
      categoryId: data.categoryId,
      available: data.available ?? true,
    },
    include: { category: true },
  });

  return ok({ item }, 201);
}
