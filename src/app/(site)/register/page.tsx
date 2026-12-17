"use client";

// রেজিস্ট্রেশন ফর্ম: নাম, ইমেইল, পাসওয়ার্ড দিয়ে নতুন customer অ্যাকাউন্ট বানায়।
// সফল হলে সরাসরি ওই তথ্য দিয়ে লগইন করিয়ে হোম পেজে পাঠিয়ে দেয়।

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // ১) সার্ভারে নতুন অ্যাকাউন্ট বানাই
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "রেজিস্ট্রেশন ব্যর্থ হয়েছে");
        setLoading(false);
        return;
      }

      // ২) অ্যাকাউন্ট তৈরি হয়েছে — এখন এই তথ্য দিয়েই লগইন করাই
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        // অ্যাকাউন্ট হয়েছে, কিন্তু অটো-লগইন ব্যর্থ — লগইন পেজে পাঠাই
        router.push("/login");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন");
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-start justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border bg-zinc-900 p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-50">রেজিস্ট্রেশন</h1>
        <p className="mt-1 text-sm text-zinc-400">
          নতুন অ্যাকাউন্ট বানিয়ে খাবার অর্ডার করুন।
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              নাম
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              placeholder="আপনার নাম"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
            />
          </div>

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
              className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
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
              minLength={6}
              autoComplete="new-password"
              placeholder="কমপক্ষে ৬ অক্ষর"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-600 px-4 py-2 font-medium text-white hover:bg-orange-500 disabled:opacity-50"
          >
            {loading ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "রেজিস্টার করুন"}
          </button>
        </form>

        <p className="mt-4 text-sm text-zinc-400">
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link href="/login" className="font-medium text-orange-400 hover:underline">
            লগইন করুন
          </Link>
        </p>
      </div>
    </main>
  );
}
