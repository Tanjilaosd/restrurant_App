// অর্ডার API:
// POST /api/orders → নতুন অর্ডার (লগইন করা যেকোনো ইউজার)
// GET  /api/orders → customer: নিজের অর্ডার; admin: সব অর্ডার
//
// নিরাপত্তা: মোট দাম কখনো ব্রাউজার থেকে নিই না — ডাটাবেসের দাম দিয়ে সার্ভারে হিসাব করি।

import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/auth-helpers";
import { ok, errorResponse, zodErrorMessage, readJson } from "@/lib/api-helpers";
import { createOrderSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) {
    return errorResponse("অর্ডার দিতে আগে লগইন করুন", 401);
  }

  const body = await readJson(request);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(zodErrorMessage(parsed.error), 400);
  }

  // একই খাবার যদি কার্টে দুইবার থাকে, সংখ্যাগুলো যোগ করি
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

  // সব খাবার ডাটাবেসে আছে ও available কি না যাচাই
  const menuById = new Map(menuItems.map((m) => [m.id, m]));
  for (const id of ids) {
    const menuItem = menuById.get(id);
    if (!menuItem || !menuItem.available) {
      return errorResponse(
        "কার্টের কোনো খাবার এখন আর পাওয়া যাচ্ছে না। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।",
        400
      );
    }
  }

  // দাম ডাটাবেস থেকে হিসাব করি (ব্রাউজারের দামে ভরসা করি না)
  let total = 0;
  const orderItemsData = ids.map((id) => {
    const menuItem = menuById.get(id)!;
    const quantity = quantityById.get(id)!;
    const unitPrice = Number(menuItem.price);
    total += unitPrice * quantity;
    return {
      menuItemId: id,
      quantity,
      price: unitPrice, // অর্ডারের সময়ের দাম সংরক্ষণ করি
    };
  });

  // অর্ডার ও তার আইটেমগুলো একসাথে (transaction) সেভ করি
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
    return errorResponse("অর্ডার দেখতে আগে লগইন করুন", 401);
  }

  const isAdmin = user.role === "ADMIN";

  const orders = await prisma.order.findMany({
    // অ্যাডমিন সব অর্ডার দেখবে, customer শুধু নিজের
    where: isAdmin ? {} : { userId: user.id },
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { menuItem: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return ok({ orders });
}
