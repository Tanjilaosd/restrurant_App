// অ্যাডমিন: মেনু ম্যানেজমেন্ট পেজ।
// সব খাবার (available হোক বা না হোক) ক্যাটাগরি অনুযায়ী সাজিয়ে দেখায়।

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import AdminMenuList, {
  type AdminMenuItem,
} from "@/components/admin-menu-list";

export const instant = false;

export default async function AdminMenuPage() {
  await requireAdmin();

  const rawItems = await prisma.menuItem.findMany({
    include: { category: true },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
  });

  // Decimal দামকে number করে ক্লায়েন্ট কম্পোনেন্টে পাঠাই
  const items: AdminMenuItem[] = rawItems.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description,
    price: Number(m.price),
    imageUrl: m.imageUrl,
    available: m.available,
    categoryId: m.categoryId,
    categoryName: m.category.name,
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">মেনু ম্যানেজমেন্ট</h1>
        <Link
          href="/admin/menu/new"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
        >
          + নতুন খাবার
        </Link>
      </div>

      <div className="mt-6">
        <AdminMenuList items={items} />
      </div>
    </div>
  );
}
