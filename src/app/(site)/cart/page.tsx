"use client";

// Cart page: items in the cart, change quantity, total price and a "Confirm order" button.
// Ordering requires login — if not logged in, sends the user to the login page.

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
        // Send only item ids and quantities — the server calculates prices itself
        items: items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setPlacing(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong while placing the order");
      return;
    }

    // Order placed → clear the cart and go to "My Orders"
    clearCart();
    router.push("/orders?placed=1");
  }

  // Wait until localStorage has been read (otherwise "cart is empty" flashes)
  if (!loaded) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-center text-zinc-400">
        Loading cart...
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-14 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="mt-4 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-zinc-400">
          Add your favourite dishes from the menu.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-500"
        >
          Browse menu
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">Your Cart</h1>

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-xl border bg-zinc-900 p-3"
          >
            {/* Image */}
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

            {/* Name and price */}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.name}</p>
              <p className="text-sm text-zinc-400">
                {formatTaka(item.price)} × {item.quantity} ={" "}
                <span className="font-medium text-orange-400">
                  {formatTaka(item.price * item.quantity)}
                </span>
              </p>
            </div>

            {/* Decrease / increase quantity */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setQuantity(item.id, item.quantity - 1)}
                aria-label="Decrease"
                className="h-8 w-8 rounded-lg border text-lg leading-none hover:bg-zinc-800"
              >
                −
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button
                onClick={() => setQuantity(item.id, item.quantity + 1)}
                aria-label="Increase"
                className="h-8 w-8 rounded-lg border text-lg leading-none hover:bg-zinc-800"
              >
                +
              </button>
            </div>

            <button
              onClick={() => removeItem(item.id)}
              aria-label="Remove"
              className="ml-1 rounded-lg px-2 py-1 text-sm text-red-400 hover:bg-red-950/50"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Total and order button */}
      <div className="mt-6 rounded-xl border bg-zinc-900 p-4">
        <div className="flex items-center justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-orange-400">{formatTaka(totalPrice)}</span>
        </div>

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        {status === "unauthenticated" && (
          <p className="mt-3 text-sm text-zinc-400">
            You need to log in before placing an order.
          </p>
        )}

        <button
          onClick={placeOrder}
          disabled={placing}
          className="mt-4 w-full rounded-lg bg-orange-600 px-4 py-2.5 font-medium text-white hover:bg-orange-500 disabled:opacity-50"
        >
          {placing
            ? "Placing order..."
            : status === "unauthenticated"
              ? "Log in to place order"
              : "Confirm order"}
        </button>

        <Link
          href="/"
          className="mt-3 block text-center text-sm text-orange-400 hover:underline"
        >
          ← Add more items
        </Link>
      </div>
    </main>
  );
}
