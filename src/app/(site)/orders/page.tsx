// "My Orders" page (server component).
// Shows the logged-in user's own orders and their statuses.
// After placing an order, it arrives with ?placed=1 and shows a success message.

import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  formatTaka,
  formatDateTime,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/utils";

export const instant = false;

async function OrdersList({ userId }: { userId: string }) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: { include: { menuItem: true } } },
    orderBy: { createdAt: "desc" },
  });

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border bg-zinc-900 p-8 text-center">
        <p className="text-4xl">📦</p>
        <p className="mt-3 font-medium">You haven&apos;t placed any orders yet.</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-500"
        >
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="rounded-xl border bg-zinc-900 p-4">
          {/* Order header: date and status */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div>
              <p className="text-sm text-zinc-400">
                Order #{order.id.slice(-6).toUpperCase()}
              </p>
              <p className="text-sm text-zinc-400">
                {formatDateTime(order.createdAt)}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                ORDER_STATUS_STYLES[order.status]
              }`}
            >
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          {/* Item list */}
          <ul className="mt-3 space-y-1 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-2">
                <span>
                  {item.menuItem.name}{" "}
                  <span className="text-zinc-400">× {item.quantity}</span>
                </span>
                <span>{formatTaka(Number(item.price) * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex justify-between border-t pt-3 font-bold">
            <span>Total</span>
            <span className="text-orange-400">{formatTaka(Number(order.total))}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function OrdersPage({
  searchParams,
}: PageProps<"/orders">) {
  // Redirect to /login if not logged in
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/orders");

  const { placed } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">My Orders</h1>

      {placed === "1" && (
        <p className="mt-4 rounded-lg bg-green-950/50 px-4 py-3 text-green-300 ring-1 ring-green-800">
          ✅ Your order was placed successfully! The restaurant will start preparing it shortly.
        </p>
      )}

      <div className="mt-6">
        <OrdersList userId={user.id} />
      </div>
    </main>
  );
}
