"use client";

// এক ক্লিকে লগআউট করার ছোট বাটন।
// signOut() Auth.js-এর সেশন মুছে দেয়, তারপর হোম পেজে ফিরিয়ে দেয়।

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-lg border px-5 py-2 font-medium hover:bg-zinc-100"
    >
      লগআউট
    </button>
  );
}
