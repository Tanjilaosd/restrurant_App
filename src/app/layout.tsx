// সব পেজের সবচেয়ে বাইরের লেআউট।
// এখানে Auth.js-এর SessionProvider বসানো আছে, যাতে ক্লায়েন্ট কম্পোনেন্টগুলো
// useSession() দিয়ে বর্তমান লগইন অবস্থা জানতে পারে।

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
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
      <body className="min-h-full flex flex-col">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
