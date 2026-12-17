"use client";

// কার্ট পেজ: কার্টে থাকা খাবার, পিস কমানো/বাড়ানো, মোট দাম আর "অর্ডার নিশ্চিত করুন" বাটন।
// অর্ডার করতে লগইন লাগবে — না থাকলে লগইন পেজে পাঠিয়ে দেয়।

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/components/cart-context";
import { formatTaka } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { items, loaded, setQuantity, removeItem, clearCart, totalPrice } =
    useCart();

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  async function placeOrder() {
    if (!session?.user) {
      router.push("/login?callbackUrl=/cart");
      return;
    }

    setError("");
    setPlacing(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        // শুধু খাবারের আইডি ও পিস পাঠাই — দাম সার্ভার নিজে হিসাব করবে
        items: items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setPlacing(false);

    if (!res.ok) {
      setError(data.error || "অর্ডার দিতে সমস্যা হয়েছে");
      return;
    }

    // অর্ডার সফল → কার্ট খালি করে "আমার অর্ডার" পেজে যাই
    clearCart();
    router.push("/orders?placed=1");
  }

  // localStorage পড়া শেষ না হওয়া পর্যন্ত অপেক্ষা করি (নইলে এক ঝলক "কার্ট খালি" দেখায়)
  if (!loaded) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-center text-zinc-400">
        কার্ট লোড হচ্ছে...
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-14 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="mt-4 text-2xl font-bold">আপনার কার্ট খালি</h1>
        <p className="mt-2 text-zinc-400">
          মেনু থেকে পছন্দের খাবার কার্টে যোগ করুন।
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-500"
        >
          মেনু দেখুন
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">আপনার কার্ট</h1>

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-xl border bg-zinc-900 p-3"
          >
            {/* ছবি */}
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-orange-950">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl">
                  🍲
                </div>
              )}
            </div>

            {/* নাম ও দাম */}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.name}</p>
              <p className="text-sm text-zinc-400">
                {formatTaka(item.price)} × {item.quantity} ={" "}
                <span className="font-medium text-orange-400">
                  {formatTaka(item.price * item.quantity)}
                </span>
              </p>
            </div>

            {/* পিস কমানো/বাড়ানো */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setQuantity(item.id, item.quantity - 1)}
                aria-label="কমান"
                className="h-8 w-8 rounded-lg border text-lg leading-none hover:bg-zinc-800"
              >
                −
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button
                onClick={() => setQuantity(item.id, item.quantity + 1)}
                aria-label="বাড়ান"
                className="h-8 w-8 rounded-lg border text-lg leading-none hover:bg-zinc-800"
              >
                +
              </button>
            </div>

            <button
              onClick={() => removeItem(item.id)}
              aria-label="বাদ দিন"
              className="ml-1 rounded-lg px-2 py-1 text-sm text-red-400 hover:bg-red-950/50"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* মোট ও অর্ডার বাটন */}
      <div className="mt-6 rounded-xl border bg-zinc-900 p-4">
        <div className="flex items-center justify-between text-lg font-bold">
          <span>মোট</span>
          <span className="text-orange-400">{formatTaka(totalPrice)}</span>
        </div>

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        {status === "unauthenticated" && (
          <p className="mt-3 text-sm text-zinc-400">
            অর্ডার করতে আগে লগইন করতে হবে।
          </p>
        )}

        <button
          onClick={placeOrder}
          disabled={placing}
          className="mt-4 w-full rounded-lg bg-orange-600 px-4 py-2.5 font-medium text-white hover:bg-orange-500 disabled:opacity-50"
        >
          {placing
            ? "অর্ডার হচ্ছে..."
            : status === "unauthenticated"
              ? "লগইন করে অর্ডার করুন"
              : "অর্ডার নিশ্চিত করুন"}
        </button>

        <Link
          href="/"
          className="mt-3 block text-center text-sm text-orange-400 hover:underline"
        >
          ← আরও খাবার যোগ করুন
        </Link>
      </div>
    </main>
  );
}
