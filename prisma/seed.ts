// Seed script: fills the database with sample data to start with.
// Run with: pnpm prisma db seed
// Running it again does not duplicate data (it uses upsert / findFirst).

import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // ── 1) One admin user ────────────────────────────────────────
  // Never store plain passwords; hash them with bcrypt.
  const adminPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@restaurant.com" },
    update: {}, // if it already exists, leave it as is
    create: {
      name: "Restaurant Admin",
      email: "admin@restaurant.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("👤 Admin ready:", admin.email, "(password: admin123)");

  // ── 2) Categories and their items ────────────────────────────
  // Each category with its list of dishes.
  // Images are free Unsplash photos (can be changed later from the admin panel).
  const menuData = [
    {
      category: "Rice",
      items: [
        {
          name: "Chicken Biryani",
          description: "Spiced chicken biryani with fragrant basmati rice",
          price: 250,
          imageUrl:
            "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80",
        },
        {
          name: "Beef Tehari",
          description: "Beef tehari cooked with aromatic rice",
          price: 280,
          imageUrl:
            "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&q=80",
        },
        {
          name: "Fried Rice",
          description: "Chinese-style fried rice with egg and vegetables",
          price: 160,
          imageUrl:
            "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80",
        },
      ],
    },
    {
      category: "Burger",
      items: [
        {
          name: "Beef Burger",
          description: "Beef patty with cheese and fresh salad",
          price: 220,
          imageUrl:
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
        },
        {
          name: "Chicken Burger",
          description: "Crispy chicken patty with mayo sauce",
          price: 180,
          imageUrl:
            "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600&q=80",
        },
      ],
    },
    {
      category: "Drinks",
      items: [
        {
          name: "Mango Lassi",
          description: "Chilled mango and yogurt lassi",
          price: 90,
          imageUrl:
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80",
        },
        {
          name: "Cold Coffee",
          description: "Chilled coffee made with milk",
          price: 120,
          imageUrl:
            "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
        },
      ],
    },
  ];

  for (const group of menuData) {
    // Take the category if it exists, otherwise create it
    const category = await prisma.category.upsert({
      where: { name: group.category },
      update: {},
      create: { name: group.category },
    });

    for (const item of group.items) {
      // MenuItem.name is not unique, so look it up first
      const existing = await prisma.menuItem.findFirst({
        where: { name: item.name, categoryId: category.id },
      });

      if (!existing) {
        await prisma.menuItem.create({
          data: {
            name: item.name,
            description: item.description,
            price: item.price,
            imageUrl: item.imageUrl,
            categoryId: category.id,
          },
        });
      }
    }
    console.log(`🍽️  Category "${group.category}": ${group.items.length} items`);
  }

  console.log("✅ Seed complete!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    // Close the DB connection when done, otherwise the script hangs
    await prisma.$disconnect();
  });
