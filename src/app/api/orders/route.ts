// Orders API:
// POST /api/orders → place a new order (any logged-in user)
// GET  /api/orders → customer: own orders; admin: all orders
//
// Security: the total is never taken from the browser — the server calculates it from DB prices.

import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { createOrderSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("Please log in before placing an order", 401);
  }

  const body = await readJson(request);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  // If the same item appears twice in the cart, add the quantities together
  const quantityById = new Map<string, number>();
  for (const item of parsed.data.items) {
    quantityById.set(
      item.menuItemId,
      (quantityById.get(item.menuItemId) ?? 0) + item.quantity
    );
  }
  const ids = [...quantityById.keys()];

  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: ids } },
  });

  // Make sure every item exists in the DB and is available
  const menuById = new Map(menuItems.map((m) => [m.id, m]));
  for (const id of ids) {
    const menuItem = menuById.get(id);
    if (!menuItem || !menuItem.available) {
      return errorResponse(
        "One of the items in your cart is no longer available. Refresh the page and try again.",
        400
      );
    }
  }

  // Calculate prices from the database (never trust browser prices)
  let total = 0;
  const orderItemsData = ids.map((id) => {
    const menuItem = menuById.get(id)!;
    const quantity = quantityById.get(id)!;
    const unitPrice = Number(menuItem.price);
    total += unitPrice * quantity;
    return {
      menuItemId: id,
      quantity,
      price: unitPrice, // save the price at the time of ordering
    };
  });

  // Save the order and its items together (a transaction)
  const order = await prisma.order.create({
    data: {
      userId: user.id,
      total,
      items: { create: orderItemsData },
    },
    include: {
      items: { include: { menuItem: true } },
    },
  });

  return ok({ order }, 201);
}

export async function GET() {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("Please log in to view orders", 401);
  }

  const isAdmin = user.role === "ADMIN";

  const orders = await prisma.order.findMany({
    // Admins see all orders; customers only their own
    where: isAdmin ? {} : { userId: user.id },
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { menuItem: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return ok({ orders });
}
