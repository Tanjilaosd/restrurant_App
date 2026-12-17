"use client";

// Small one-click logout button.
// signOut() clears the Auth.js session and returns to the home page.

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-lg border px-5 py-2 font-medium hover:bg-zinc-800"
    >
      Logout
    </button>
  );
}
