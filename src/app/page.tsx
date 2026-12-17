// হোম পেজ — ধাপ ৩-এ শুধু ছোট একটা ডেমো, যাতে Auth.js কাজ করছে কি না চোখে দেখা যায়।
// ধাপ ৬-এ এটি আসল মেনু (ক্যাটাগরি + খাবার) দেখানোর পেজে বদলে যাবে।
// এই কম্পোনেন্টটি session পড়ে, তাই Suspense-এর ভেতরে রাখা হয়েছে।

import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth-helpers";
import LogoutButton from "@/components/logout-button";

async function SessionInfo() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="text-center">
        <p className="text-zinc-600">আপনি এখনো লগইন করেননি।</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-700"
        >
          লগইন করুন
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className="text-lg">
        স্বাগতম, <span className="font-semibold">{user.name}</span> 👋
      </p>
      <p className="mt-1 text-sm text-zinc-600">
        আপনার রোল: <span className="font-medium">{user.role}</span>
      </p>
      <div className="mt-4 flex justify-center gap-3">
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white hover:bg-zinc-700"
          >
            Admin Panel
          </Link>
        )}
        <LogoutButton />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4">
      <h1 className="mb-6 text-3xl font-bold text-orange-600">🍽️ Restaurant App</h1>

      {/* session পড়াটা Suspense-এর ভেতরে, তাই পেজ বাকি অংশ আগে দেখায় */}
      <Suspense fallback={<p className="text-zinc-500">লোড হচ্ছে...</p>}>
        <SessionInfo />
      </Suspense>
    </main>
  );
}
