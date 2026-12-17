// অ্যাডমিন সেকশনের কমন লেআউট।
// /admin দিয়ে শুরু হওয়া যেকোনো পেজে ঢোকার আগে এই লেআউট চলে —
// তাই এখানে একবার চেক করলেই পুরো admin সেকশন সুরক্ষিত হয়।
// proxy.ts আগেই চেক করে, তবু এখানেও আবার চেক করছি (দুই স্তরের নিরাপত্তা)।

import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import LogoutButton from "@/components/logout-button";

// এই লেআউট session (cookie) পড়ে, তাই instant validation থেকে বাদ দিলাম
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="border-b bg-zinc-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium">
            <Link href="/admin" className="text-lg font-bold text-orange-400">
              Admin Panel
            </Link>
            <Link href="/admin/menu" className="hover:text-orange-400">
              মেনু
            </Link>
            <Link href="/admin/orders" className="hover:text-orange-400">
              অর্ডার
            </Link>
            <Link href="/admin/bookings" className="hover:text-orange-400">
              বুকিং
            </Link>
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-zinc-400">{admin.name}</span>
            <Link href="/" className="text-orange-400 hover:underline">
              সাইটে ফিরুন
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
