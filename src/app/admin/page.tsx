// অ্যাডমিন ড্যাশবোর্ড: কত খাবার, কত অর্ডার (কতটা অপেক্ষমাণ), কত বুকিং (কতটা অপেক্ষমাণ) —
// এক নজরে দেখা যায়। নিচে সর্বশেষ কয়েকটা অর্ডারও দেখানো হয়।

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  formatTaka,
  formatDateTime,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/utils";

export const instant = false;

export default async function AdminHomePage() {
  const admin = await requireAdmin();

  // একসাথে সব হিসাব নিয়ে আসি (parallel)
  const [
    menuCount,
    orderCount,
    pendingOrders,
    bookingCount,
    pendingBookings,
    recentOrders,
  ] = await Promise.all([
    prisma.menuItem.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    }),
  ]);

  const stats = [
    {
      label: "মোট খাবার",
      value: menuCount,
      href: "/admin/menu",
      color: "text-orange-400",
    },
    {
      label: "মোট অর্ডার",
      value: orderCount,
      sub: `${pendingOrders}টি অপেক্ষমাণ`,
      href: "/admin/orders",
      color: "text-blue-400",
    },
    {
      label: "মোট বুকিং",
      value: bookingCount,
      sub: `${pendingBookings}টি অপেক্ষমাণ`,
      href: "/admin/bookings",
      color: "text-green-400",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">স্বাগতম, {admin.name} 👋</h1>
      <p className="mt-1 text-sm text-zinc-400">{admin.email}</p>

      {/* পরিসংখ্যানের কার্ড */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border bg-zinc-900 p-5 shadow-sm transition hover:shadow-md"
          >
            <p className="text-sm text-zinc-400">{s.label}</p>
            <p className={`mt-1 text-3xl font-bold ${s.color}`}>{s.value}</p>
            {s.sub && <p className="mt-1 text-xs text-zinc-400">{s.sub}</p>}
          </Link>
        ))}
      </div>

      {/* দ্রুত কাজের লিংক */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/menu/new"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-500"
        >
          + নতুন খাবার
        </Link>
        <Link
          href="/admin/orders"
          className="rounded-lg border bg-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-800"
        >
          অর্ডার দেখুন
        </Link>
        <Link
          href="/admin/bookings"
          className="rounded-lg border bg-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-800"
        >
          বুকিং দেখুন
        </Link>
      </div>

      {/* সর্বশেষ অর্ডার */}
      <h2 className="mt-8 text-lg font-bold">সর্বশেষ অর্ডার</h2>
      {recentOrders.length === 0 ? (
        <p className="mt-3 rounded-xl border bg-zinc-900 p-6 text-sm text-zinc-400">
          এখনো কোনো অর্ডার আসেনি।
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {recentOrders.map((order) => (
            <Link
              key={order.id}
              href="/admin/orders"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-zinc-900 px-4 py-3 text-sm hover:bg-zinc-950"
            >
              <span>
                <span className="font-medium">{order.user.name}</span> —{" "}
                {formatTaka(Number(order.total))}
              </span>
              <span className="flex items-center gap-3">
                <span className="text-zinc-400">
                  {formatDateTime(order.createdAt)}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    ORDER_STATUS_STYLES[order.status]
                  }`}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
