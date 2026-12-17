// Home page: shows the menu grouped by category (straight from the database).
// The DB data loads inside Suspense, so the rest of the page appears immediately.

import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import MenuBrowser, { type MenuItemView } from "@/components/menu-browser";

// Load available items from the DB and shape them for the client component
async function MenuSection() {
  // Prisma returns Decimal, so convert to number before sending to the client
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
      {/* Top banner */}
      <section className="bg-gradient-to-r from-orange-950 via-orange-900 to-amber-900 px-4 py-10 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold sm:text-4xl">
            🍽️ Welcome to Our Restaurant
          </h1>
          <p className="mt-2 text-orange-100">
            Browse the menu, add items to your cart, place an order — and book a table if you like.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <p className="mx-auto max-w-6xl px-4 py-10 text-center text-zinc-400">
            Loading menu...
          </p>
        }
      >
        <MenuSection />
      </Suspense>
    </main>
  );
}
