// অ্যাডমিন মেনু লিস্ট (ক্লায়েন্ট কম্পোনেন্ট)।
// প্রতিটা খাবারের পাশে: এডিট লিংক, "লুকান/দেখান" বাটন আর ডিলিট বাটন।

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatTaka } from "@/lib/utils";

export type AdminMenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  categoryId: string;
  categoryName: string;
};

export default function AdminMenuList({
  items,
}: {
  items: AdminMenuItem[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // available সত্য/মিথ্যা উল্টে দিই
  async function toggleAvailable(item: AdminMenuItem) {
    setError("");
    setBusyId(item.id);
    const res = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);

    if (!res.ok) {
      setError(data.error || "পরিবর্তন করা যায়নি");
      return;
    }
    router.refresh();
  }

  async function deleteItem(item: AdminMenuItem) {
    if (!confirm(`"${item.name}" সত্যিই ডিলিট করতে চান?`)) return;

    setError("");
    setBusyId(item.id);
    const res = await fetch(`/api/menu/${item.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);

    if (!res.ok) {
      setError(data.error || "ডিলিট করা যায়নি");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      {error && (
        <p className="mb-4 rounded-lg bg-red-950/50 px-4 py-2 text-sm text-red-300 ring-1 ring-red-800">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-xl border bg-zinc-900 p-6 text-sm text-zinc-400">
          এখনো কোনো খাবার নেই। উপরের &quot;নতুন খাবার&quot; বাটনে চাপ দিয়ে যোগ করুন।
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border bg-zinc-900 p-3"
            >
              {/* ছবি */}
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-orange-950">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xl">
                    🍲
                  </div>
                )}
              </div>

              {/* নাম, ক্যাটাগরি, দাম */}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {item.name}{" "}
                  {!item.available && (
                    <span className="ml-1 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-300">
                      লুকানো
                    </span>
                  )}
                </p>
                <p className="text-sm text-zinc-400">
                  {item.categoryName} · {formatTaka(item.price)}
                </p>
              </div>

              {/* বাটনগুলো */}
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link
                  href={`/admin/menu/${item.id}/edit`}
                  className="rounded-lg border px-3 py-1.5 hover:bg-zinc-800"
                >
                  এডিট
                </Link>
                <button
                  onClick={() => toggleAvailable(item)}
                  disabled={busyId === item.id}
                  className="rounded-lg border px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-50"
                >
                  {item.available ? "লুকান" : "দেখান"}
                </button>
                <button
                  onClick={() => deleteItem(item)}
                  disabled={busyId === item.id}
                  className="rounded-lg px-3 py-1.5 text-red-400 hover:bg-red-950/50 disabled:opacity-50"
                >
                  ডিলিট
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
