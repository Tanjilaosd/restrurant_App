// হোম পেজ: ক্যাটাগরি অনুযায়ী মেনু দেখায় (ডাটাবেস থেকে সরাসরি)।
// ডাটাবেসের ডেটা Suspense-এর ভেতরে লোড হয়, তাই পেজের বাকি অংশ আগেই দেখা যায়।

import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import MenuBrowser, { type MenuItemView } from "@/components/menu-browser";

// ডাটাবেস থেকে available খাবারগুলো এনে ক্লায়েন্ট কম্পোনেন্টের জন্য সহজ ফরম্যাটে সাজাই
async function MenuSection() {
  // Prisma থেকে Decimal আসে, ক্লায়েন্টে পাঠানোর আগে number করি
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      menuItems: {
        where: { available: true },
        orderBy: { name: "asc" },
      },
    },
  });

  const catList = categories.map((c) => ({ id: c.id, name: c.name }));

  const items: MenuItemView[] = categories.flatMap((c) =>
    c.menuItems.map((m) => ({
      id: m.id,
      name: m.name,
      description: m.description,
      price: Number(m.price),
      imageUrl: m.imageUrl,
      categoryId: c.id,
      categoryName: c.name,
    }))
  );

  return <MenuBrowser categories={catList} items={items} />;
}

export default function Home() {
  return (
    <main className="flex-1">
      {/* উপরে ছোট ব্যানার */}
      <section className="bg-gradient-to-r from-orange-950 via-orange-900 to-amber-900 px-4 py-10 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold sm:text-4xl">
            🍽️ আমাদের রেস্টুরেন্টে স্বাগতম
          </h1>
          <p className="mt-2 text-orange-100">
            মেনু দেখুন, কার্টে যোগ করুন, অর্ডার দিন — আর চাইলে টেবিলও বুক করে রাখুন।
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <p className="mx-auto max-w-6xl px-4 py-10 text-center text-zinc-400">
            মেনু লোড হচ্ছে...
          </p>
        }
      >
        <MenuSection />
      </Suspense>
    </main>
  );
}
