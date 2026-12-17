"use client";

// সব পেজের উপরের নেভিগেশন বার।
// বাম দিকে লোগো ও মেনু লিংক, ডানে কার্ট, অর্ডার, বুকিং আর লগইন/লগআউট।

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
        {/* লোগো */}
        <Link href="/" className="text-xl font-bold text-orange-400">
          🍽️ Restaurant
        </Link>

        {/* ডান দিকের লিংকগুলো */}
        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium sm:gap-3">
          <Link
            href="/"
            className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
          >
            মেনু
          </Link>

          <Link
            href="/cart"
            className="relative rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
          >
            কার্ট 🛒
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
                আমার অর্ডার
              </Link>
              <Link
                href="/booking"
                className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
              >
                টেবিল বুকিং
              </Link>
            </>
          )}

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-lg bg-orange-600 px-3 py-1.5 text-white hover:bg-orange-500"
            >
              অ্যাডমিন
            </Link>
          )}

          {status === "loading" ? (
            <span className="px-2 text-zinc-400">...</span>
          ) : user ? (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="rounded-lg border px-3 py-1.5 text-zinc-200 hover:bg-zinc-800"
            >
              লগআউট
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-2 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-orange-400"
              >
                লগইন
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-orange-600 px-3 py-1.5 text-white hover:bg-orange-500"
              >
                রেজিস্টার
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
