// সব পেজের সবচেয়ে বাইরের লেআউট।
// এখানে Auth.js-এর SessionProvider আর CartProvider বসানো আছে,
// যাতে সব পেজে লগইন অবস্থা ও কার্ট পাওয়া যায়।

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/components/cart-context";
import Navbar from "@/components/navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Restaurant App",
  description: "Online food ordering and table booking",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SessionProvider>
          <CartProvider>
            <Navbar />
            <div className="flex flex-1 flex-col">{children}</div>
            <footer className="border-t bg-white py-4 text-center text-sm text-zinc-500">
              © Restaurant App — মজার সাথে খাবার অর্ডার করুন
            </footer>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
