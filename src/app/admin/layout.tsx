// Shared layout for the admin section.
// This layout runs before any page under /admin —
// so one check here protects the whole admin section.
// proxy.ts checks too, but we check again here (two layers of protection).

import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import LogoutButton from "@/components/logout-button";

// This layout reads the session (cookie), so opt out of instant validation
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
              Menu
            </Link>
            <Link href="/admin/orders" className="hover:text-orange-400">
              Orders
            </Link>
            <Link href="/admin/bookings" className="hover:text-orange-400">
              Bookings
            </Link>
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-zinc-400">{admin.name}</span>
            <Link href="/" className="text-orange-400 hover:underline">
              Back to site
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
