// অ্যাডমিন ড্যাশবোর্ডের প্লেসহোল্ডার পেজ — ধাপ ১০-১২-তে আসল কনটেন্ট যোগ হবে।
// এই পেজে ঢুকতে পারলেই বুঝবেন Auth.js + role চেক ঠিকমতো কাজ করছে।

import { requireAdmin } from "@/lib/auth-helpers";

export const instant = false;

export default async function AdminHomePage() {
  const admin = await requireAdmin();

  return (
    <div>
      <h1 className="text-2xl font-bold">স্বাগতম, {admin.name} 👋</h1>
      <p className="mt-2 text-zinc-600">
        আপনি অ্যাডমিন হিসেবে লগইন করেছেন ({admin.email})।
      </p>

      <div className="mt-6 rounded-xl border bg-white p-6 text-sm text-zinc-700">
        <p className="font-medium">পরের ধাপগুলোতে এখানে যোগ হবে:</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>মেনু যোগ / এডিট / ডিলিট</li>
          <li>অর্ডারের স্ট্যাটাস বদলানো</li>
          <li>টেবিল বুকিং কনফার্ম / বাতিল</li>
        </ul>
      </div>
    </div>
  );
}
