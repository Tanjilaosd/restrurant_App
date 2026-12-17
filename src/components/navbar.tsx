"use client";

// Navigation bar shown at the top of customer pages.
// Logo and nav links on the left, cart, orders, booking and login/logout on the right.

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/components/cart-context";

export default function Navbar() {
  const { data: session, status } = useSession();
  const { totalItems, loaded } = useCart();
  const user = session?.user;

  return (
    <header className="sticky top-0 z-40 border-b bg-zinc-900/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-orange-400">
          🍽️ Restaurant
        </Link>

        {/* Links on the right */}
        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium sm:gap-3">
          <Link
            href="/"
            className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
          >
            Menu
          </Link>

          <Link
            href="/cart"
            className="relative rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
          >
            Cart 🛒
            {loaded && totalItems > 0 && (
              <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          {user && (
            <>
              <Link
                href="/orders"
                className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
              >
                My Orders
              </Link>
              <Link
                href="/booking"
                className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
              >
                Table Booking
              </Link>
            </>
          )}

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-lg bg-orange-600 px-3 py-1.5 text-white hover:bg-orange-500"
            >
              Admin
            </Link>
          )}

          {status === "loading" ? (
            <span className="px-2 text-zinc-400">...</span>
          ) : user ? (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="rounded-lg border px-3 py-1.5 text-zinc-200 hover:bg-zinc-800"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-orange-600 px-3 py-1.5 text-white hover:bg-orange-500"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
