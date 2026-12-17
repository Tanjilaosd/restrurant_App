// অ্যাডমিন: সব টেবিল বুকিং দেখার ও কনফার্ম/বাতিল করার পেজ।

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import AdminBookingsList, {
  type AdminBooking,
} from "@/components/admin-bookings-list";

export const instant = false;

export default async function AdminBookingsPage() {
  await requireAdmin();

  const rawBookings = await prisma.booking.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  const bookings: AdminBooking[] = rawBookings.map((b) => ({
    id: b.id,
    status: b.status,
    date: b.date.toISOString(),
    time: b.time,
    guests: b.guests,
    customerName: b.user.name,
    customerEmail: b.user.email,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold">বুকিং ম্যানেজমেন্ট</h1>
      <p className="mt-1 text-sm text-zinc-400">
        নতুন বুকিং অনুরোধ নিশ্চিত করুন বা বাতিল করুন।
      </p>

      <div className="mt-6">
        <AdminBookingsList bookings={bookings} />
      </div>
    </div>
  );
}
