// ক্যাটাগরি API: সব ক্যাটাগরি (নাম অনুযায়ী সাজানো) রিটার্ন করে।
// GET /api/categories

import { prisma } from "@/lib/prisma";
import { ok } from "@/lib/api-helpers";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { menuItems: true } },
    },
  });

  return ok({ categories });
}
