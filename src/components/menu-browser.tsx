// মেনু ব্রাউজার (ক্লায়েন্ট কম্পোনেন্ট)।
// উপরে ক্যাটাগরির ট্যাব, নিচে খাবারের কার্ড। "কার্টে যোগ" চাপলে কার্টে যায়।

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useCart } from "@/components/cart-context";
import { formatTaka } from "@/lib/utils";

// সার্ভার থেকে পাঠানো খাবারের ডেটা (শুধু দরকারি ফিল্ড, দাম number হিসেবে)
export type MenuItemView = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  categoryId: string;
  categoryName: string;
};

export default function MenuBrowser({
  categories,
  items,
}: {
  categories: { id: string; name: string }[];
  items: MenuItemView[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  // নির্বাচিত ক্যাটাগরি অনুযায়ী খাবার ছেঁকে নিই
  const visibleItems = useMemo(
    () =>
      activeCategory === "all"
        ? items
        : items.filter((item) => item.categoryId === activeCategory),
    [activeCategory, items]
  );

  function handleAdd(item: MenuItemView) {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
    });
    // ১.৫ সেকেন্ডের জন্য "যোগ হয়েছে ✓" দেখাই
    setAddedId(item.id);
    setTimeout(() => {
      setAddedId((current) => (current === item.id ? null : current));
    }, 1500);
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6">
      {/* ক্যাটাগরির ট্যাব */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory("all")}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            activeCategory === "all"
              ? "bg-orange-600 text-white"
              : "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-700 hover:bg-zinc-800"
          }`}
        >
          সব
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeCategory === cat.id
                ? "bg-orange-600 text-white"
                : "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-700 hover:bg-zinc-800"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <p className="rounded-xl border bg-zinc-900 p-8 text-center text-zinc-400">
          এই ক্যাটাগরিতে এখন কোনো খাবার নেই।
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border bg-zinc-900 shadow-sm transition hover:shadow-md"
            >
              {/* ছবি — না থাকলে রঙিন প্লেসহোল্ডার */}
              <div className="relative h-40 w-full bg-orange-950">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl">
                    🍲
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-zinc-800/90 px-2 py-0.5 text-xs font-medium text-orange-300">
                  {item.categoryName}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-lg font-semibold text-zinc-50">
                  {item.name}
                </h3>
                {item.description && (
                  <p className="mt-1 flex-1 text-sm text-zinc-400">
                    {item.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-lg font-bold text-orange-400">
                    {formatTaka(item.price)}
                  </span>
                  <button
                    onClick={() => handleAdd(item)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium text-white transition ${
                      addedId === item.id
                        ? "bg-green-700"
                        : "bg-orange-600 hover:bg-orange-500"
                    }`}
                  >
                    {addedId === item.id ? "যোগ হয়েছে ✓" : "কার্টে যোগ"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
