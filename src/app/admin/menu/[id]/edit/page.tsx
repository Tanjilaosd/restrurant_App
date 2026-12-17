// অ্যাডমিন: একটা খাবার এডিট করার পেজ।
// URL-এর [id] দিয়ে খাবার খুঁজে ফর্মে আগের মানগুলো বসিয়ে দিই।

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import MenuForm from "@/components/menu-form";

export const instant = false;

export default async function EditMenuItemPage({
  params,
}: PageProps<"/admin/menu/[id]/edit">) {
  await requireAdmin();

  const { id } = await params;

  const [item, categories] = await Promise.all([
    prisma.menuItem.findUnique({ where: { id } }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!item) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">খাবার এডিট</h1>
      <div className="mt-6 rounded-xl border bg-zinc-900 p-5">
        <MenuForm
          categories={categories}
          itemId={item.id}
          initialValues={{
            name: item.name,
            description: item.description ?? "",
            price: Number(item.price),
            imageUrl: item.imageUrl ?? "",
            categoryId: item.categoryId,
            available: item.available,
          }}
        />
      </div>
    </div>
  );
}
