"use client";

// টেবিল বুকিং ফর্ম: তারিখ, সময়, জনসংখ্যা নিয়ে /api/bookings-এ পাঠায়।
// সফল হলে পেজ রিফ্রেশ করি যাতে নিচের "আমার বুকিং" তালিকায় নতুনটা দেখায়।

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toDateInputValue } from "@/lib/utils";

// সময় বেছে নেওয়ার অপশনগুলো (দুপুর ১২টা থেকে রাত ১০টা)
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
      setError(data.error || "বুকিং দিতে সমস্যা হয়েছে");
      return;
    }

    setSuccess("✅ আপনার বুকিং অনুরোধ পাঠানো হয়েছে! অ্যাডমিন কনফার্ম করলে স্ট্যাটাস বদলে যাবে।");
    router.refresh(); // "আমার বুকিং" তালিকা আপডেট করি
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="date" className="block text-sm font-medium">
            তারিখ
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
            সময়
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
            কতজন আসবেন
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

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-700">{success}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-700 disabled:opacity-50"
      >
        {loading ? "পাঠানো হচ্ছে..." : "টেবিল বুক করুন"}
      </button>
    </form>
  );
}
