// Admin: menu management page.
// Shows all items (available or not) sorted by category.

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

  // Convert Decimal price to number before sending to the client component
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
        <h1 className="text-2xl font-bold">Menu Management</h1>
        <Link
          href="/admin/menu/new"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-500"
        >
          + New item
        </Link>
      </div>

      <div className="mt-6">
        <AdminMenuList items={items} />
      </div>
    </div>
  );
}
