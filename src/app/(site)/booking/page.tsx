// টেবিল বুকিং পেজ (সার্ভার কম্পোনেন্ট)।
// লগইন না থাকলে /login-এ পাঠায়।
// বাম দিকে বুকিং ফর্ম (ক্লায়েন্ট কম্পোনেন্ট), নিচে নিজের আগের বুকিংগুলোর তালিকা।

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-helpers";
import BookingForm from "@/components/booking-form";
import {
  formatDate,
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_STYLES,
} from "@/lib/utils";

export const instant = false;

async function MyBookings({ userId }: { userId: string }) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  if (bookings.length === 0) {
    return (
      <p className="rounded-xl border bg-zinc-900 p-6 text-center text-sm text-zinc-400">
        এখনো কোনো বুকিং করেননি।
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((b) => (
        <div
          key={b.id}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-zinc-900 p-4"
        >
          <div>
            <p className="font-semibold">
              {formatDate(b.date)} — {b.time}
            </p>
            <p className="text-sm text-zinc-400">{b.guests} জনের টেবিল</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              BOOKING_STATUS_STYLES[b.status]
            }`}
          >
            {BOOKING_STATUS_LABELS[b.status]}
          </span>
        </div>
      ))}
    </div>
  );
}

export default async function BookingPage() {
  // লগইন না থাকলে লগইন পেজে পাঠাই
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/booking");

  // আজকের তারিখ (date ইনপুটের min হিসেবে) — সার্ভারে একবার হিসাব হয়, তাই নিরাপদ
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">টেবিল বুকিং</h1>
      <p className="mt-1 text-sm text-zinc-400">
        তারিখ, সময় আর কতজন আসবেন তা দিয়ে টেবিল বুক করুন।
      </p>

      <div className="mt-6 rounded-xl border bg-zinc-900 p-5">
        <BookingForm minDate={today} />
      </div>

      <h2 className="mt-8 text-lg font-bold">আমার বুকিং</h2>
      <div className="mt-3">
        <MyBookings userId={user.id} />
      </div>
    </main>
  );
}
