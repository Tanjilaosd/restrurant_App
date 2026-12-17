"use client";

// Table booking form: sends date, time and number of guests to /api/bookings.
// On success, refreshes the page so the new booking shows in the "My Bookings" list.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toDateInputValue } from "@/lib/utils";

// Time options (noon to 10 PM)
const TIME_SLOTS = [
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

export default function BookingForm({ minDate }: { minDate: string }) {
  const router = useRouter();

  const [date, setDate] = useState(toDateInputValue(new Date()));
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, time, guests }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong while booking");
      return;
    }

    setSuccess("✅ Your booking request was sent! The status will change once an admin confirms it.");
    router.refresh(); // update the "My Bookings" list
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="date" className="block text-sm font-medium">
            Date
          </label>
          <input
            id="date"
            type="date"
            required
            min={minDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label htmlFor="time" className="block text-sm font-medium">
            Time
          </label>
          <select
            id="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="guests" className="block text-sm font-medium">
            Number of guests
          </label>
          <input
            id="guests"
            type="number"
            required
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {success && <p className="text-sm text-green-300">{success}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-500 disabled:opacity-50"
      >
        {loading ? "Sending..." : "Book table"}
      </button>
    </form>
  );
}
