// Admin order management (client component).
// Status buttons for each order: Pending → Preparing → Delivered.

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  formatTaka,
  formatDateTime,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/utils";

export type AdminOrder = {
  id: string;
  status: "PENDING" | "PREPARING" | "DELIVERED";
  total: number;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  items: { id: string; name: string; quantity: number; price: number }[];
};

const STATUS_FLOW: ("PENDING" | "PREPARING" | "DELIVERED")[] = [
  "PENDING",
  "PREPARING",
  "DELIVERED",
];

export default function AdminOrdersList({
  orders,
}: {
  orders: AdminOrder[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function updateStatus(id: string, status: AdminOrder["status"]) {
    setError("");
    setBusyId(id);
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);

    if (!res.ok) {
      setError(data.error || "Could not change status");
      return;
    }
    router.refresh();
  }

  if (orders.length === 0) {
    return (
      <p className="rounded-xl border bg-zinc-900 p-6 text-sm text-zinc-400">
        No orders yet.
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

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border bg-zinc-900 p-4">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
              <div>
                <p className="font-semibold">
                  #{order.id.slice(-6).toUpperCase()} — {order.customerName}
                </p>
                <p className="text-sm text-zinc-400">
                  {formatDateTime(order.createdAt)} · {order.customerEmail}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  ORDER_STATUS_STYLES[order.status]
                }`}
              >
                {ORDER_STATUS_LABELS[order.status]}
              </span>
            </div>

            {/* Items */}
            <ul className="mt-3 space-y-1 text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-2">
                  <span>
                    {item.name}{" "}
                    <span className="text-zinc-400">× {item.quantity}</span>
                  </span>
                  <span>{formatTaka(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex justify-between border-t pt-3 font-bold">
              <span>Total</span>
              <span className="text-orange-400">{formatTaka(order.total)}</span>
            </div>

            {/* Status buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-zinc-400">Status:</span>
              {STATUS_FLOW.map((status) => (
                <button
                  key={status}
                  onClick={() => updateStatus(order.id, status)}
                  disabled={busyId === order.id || order.status === status}
                  className={`rounded-lg px-3 py-1.5 font-medium disabled:opacity-100 ${
                    order.status === status
                      ? "bg-orange-600 text-white"
                      : "border hover:bg-zinc-800"
                  }`}
                >
                  {ORDER_STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
