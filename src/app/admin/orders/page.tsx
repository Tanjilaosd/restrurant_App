// অ্যাডমিন: সব অর্ডার দেখার ও স্ট্যাটাস বদলানোর পেজ।

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import AdminOrdersList, {
  type AdminOrder,
} from "@/components/admin-orders-list";

export const instant = false;

export default async function AdminOrdersPage() {
  await requireAdmin();

  const rawOrders = await prisma.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { menuItem: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Decimal → number করে ক্লায়েন্টে পাঠাই
  const orders: AdminOrder[] = rawOrders.map((o) => ({
    id: o.id,
    status: o.status,
    total: Number(o.total),
    createdAt: o.createdAt.toISOString(),
    customerName: o.user.name,
    customerEmail: o.user.email,
    items: o.items.map((i) => ({
      id: i.id,
      name: i.menuItem.name,
      quantity: i.quantity,
      price: Number(i.price),
    })),
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold">অর্ডার ম্যানেজমেন্ট</h1>
      <p className="mt-1 text-sm text-zinc-400">
        অর্ডারের স্ট্যাটাস বদলে কাস্টমারকে জানান।
      </p>

      <div className="mt-6">
        <AdminOrdersList orders={orders} />
      </div>
    </div>
  );
}
