// "আমার অর্ডার" পেজ (সার্ভার কম্পোনেন্ট)।
// লগইন করা ইউজারের নিজের অর্ডারগুলো ও তাদের স্ট্যাটাস দেখায়।
// অর্ডার প্লেস হওয়ার পরে ?placed=1 নিয়ে এলে সফলতার বার্তা দেখায়।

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
        <p className="mt-3 font-medium">এখনো কোনো অর্ডার দেননি।</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-500"
        >
          মেনু দেখুন
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="rounded-xl border bg-zinc-900 p-4">
          {/* অর্ডারের হেডার: তারিখ ও স্ট্যাটাস */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div>
              <p className="text-sm text-zinc-400">
                অর্ডার #{order.id.slice(-6).toUpperCase()}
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

          {/* আইটেমের তালিকা */}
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
            <span>মোট</span>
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
  // লগইন না থাকলে /login-এ পাঠাই
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/orders");

  const { placed } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">আমার অর্ডার</h1>

      {placed === "1" && (
        <p className="mt-4 rounded-lg bg-green-950/50 px-4 py-3 text-green-300 ring-1 ring-green-800">
          ✅ আপনার অর্ডার সফলভাবে দেওয়া হয়েছে! রেস্টুরেন্ট শিগগিরই তৈরি শুরু করবে।
        </p>
      )}

      <div className="mt-6">
        <OrdersList userId={user.id} />
      </div>
    </main>
  );
}
