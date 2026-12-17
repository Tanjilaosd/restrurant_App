"use client";

// লগইন ফর্ম (এই ধাপে শুধু টেস্ট করার জন্য সাধারণ সংস্করণ;
// রেজিস্ট্রেশন পেজসহ পূর্ণ রূপ ধাপ ৫-এ আসবে)।

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // signIn Auth.js-কে বলে: "credentials" পদ্ধতিতে এই ইমেইল/পাসওয়ার্ড দিয়ে লগইন করো
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">লগইন</h1>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            ইমেইল
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-black placeholder:text-zinc-400 outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium">
            পাসওয়ার্ড
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="আপনার পাসওয়ার্ড"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-black placeholder:text-zinc-400 outline-none focus:border-orange-500"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-orange-600 px-4 py-2 font-medium text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
        </button>
      </form>

      <p className="mt-4 text-sm text-zinc-600">
        টেস্ট অ্যাডমিন: admin@restaurant.com / admin123
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
