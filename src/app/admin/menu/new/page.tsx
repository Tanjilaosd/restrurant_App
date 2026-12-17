// Admin: page to add a new menu item.

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import MenuForm from "@/components/menu-form";

export const instant = false;

export default async function NewMenuItemPage() {
  await requireAdmin();

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  if (categories.length === 0) {
    return (
      <p className="rounded-xl border bg-zinc-900 p-6 text-sm text-zinc-400">
        At least one category is needed first (running the seed creates Rice, Burger and Drinks).
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">New Item</h1>
      <div className="mt-6 rounded-xl border bg-zinc-900 p-5">
        <MenuForm categories={categories} />
      </div>
    </div>
  );
}
