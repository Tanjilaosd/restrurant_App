// অ্যাডমিন বুকিং ম্যানেজমেন্ট (ক্লায়েন্ট কম্পোনেন্ট)।
// প্রতিটা বুকিংয়ের পাশে "নিশ্চিত করুন" / "বাতিল করুন" বাটন।

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  formatDate,
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_STYLES,
} from "@/lib/utils";

export type AdminBooking = {
  id: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  date: string; // ISO string
  time: string;
  guests: number;
  customerName: string;
  customerEmail: string;
};

export default function AdminBookingsList({
  bookings,
}: {
  bookings: AdminBooking[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function updateStatus(id: string, status: AdminBooking["status"]) {
    setError("");
    setBusyId(id);
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);

    if (!res.ok) {
      setError(data.error || "স্ট্যাটাস বদলানো যায়নি");
      return;
    }
    router.refresh();
  }

  if (bookings.length === 0) {
    return (
      <p className="rounded-xl border bg-zinc-900 p-6 text-sm text-zinc-400">
        এখনো কোনো বুকিং আসেনি।
      </p>
    );
  }

  return (
    <div>
      {error && (
        <p className="mb-4 rounded-lg bg-red-950/50 px-4 py-2 text-sm text-red-300 ring-1 ring-red-800">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {bookings.map((b) => (
          <div
            key={b.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-zinc-900 p-4"
          >
            <div>
              <p className="font-semibold">
                {formatDate(b.date)} — {b.time} · {b.guests} জন
              </p>
              <p className="text-sm text-zinc-400">
                {b.customerName} ({b.customerEmail})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span
                className={`rounded-full px-3 py-1 font-medium ${
                  BOOKING_STATUS_STYLES[b.status]
                }`}
              >
                {BOOKING_STATUS_LABELS[b.status]}
              </span>

              {b.status !== "CONFIRMED" && (
                <button
                  onClick={() => updateStatus(b.id, "CONFIRMED")}
                  disabled={busyId === b.id}
                  className="rounded-lg bg-green-700 px-3 py-1.5 font-medium text-white hover:bg-green-700 disabled:opacity-50"
                >
                  নিশ্চিত করুন
                </button>
              )}
              {b.status !== "CANCELLED" && (
                <button
                  onClick={() => updateStatus(b.id, "CANCELLED")}
                  disabled={busyId === b.id}
                  className="rounded-lg px-3 py-1.5 text-red-400 hover:bg-red-950/50 disabled:opacity-50"
                >
                  বাতিল করুন
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
