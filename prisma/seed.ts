// Seed স্ক্রিপ্ট: ডাটাবেসে শুরুতে দরকারি নমুনা ডেটা ভরে দেয়।
// চালানোর কমান্ড: pnpm prisma db seed
// এই স্ক্রিপ্ট বারবার চালালেও ডেটা ডুপ্লিকেট হবে না (upsert ব্যবহার করেছি)।

import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // ── ১) একজন অ্যাডমিন ইউজার ──────────────────────────────
  // পাসওয়ার্ড কখনো সরাসরি সেভ করি না, bcrypt দিয়ে hash করি।
  const adminPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@restaurant.com" },
    update: {}, // আগে থাকলে কিছু বদলাব না
    create: {
      name: "Restaurant Admin",
      email: "admin@restaurant.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("👤 Admin তৈরি:", admin.email, "(পাসওয়ার্ড: admin123)");

  // ── ২) ক্যাটাগরি ও তাদের খাবার ────────────────────────────
  // প্রতিটা ক্যাটাগরির ভেতরে তার খাবারের তালিকা।
  // ছবির জন্য Wikimedia-র ফ্রি ছবির লিংক ব্যবহার করেছি (পরে অ্যাডমিন প্যানেল থেকে বদলানো যাবে)।
  const menuData = [
    {
      category: "Rice",
      items: [
        {
          name: "Chicken Biryani",
          description: "মসলাদার চিকেন বিরিয়ানি, বাসমতি চালের সাথে",
          price: 250,
          imageUrl:
            "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80",
        },
        {
          name: "Beef Tehari",
          description: "গরুর মাংসের তেহারি, সুগন্ধি চাল দিয়ে রান্না",
          price: 280,
          imageUrl:
            "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&q=80",
        },
        {
          name: "Fried Rice",
          description: "ডিম ও সবজি দিয়ে ভাজা চাইনিজ ফ্রায়েড রাইস",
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
          description: "গরুর মাংসের প্যাটি, চিজ ও সালাদ দিয়ে তৈরি",
          price: 220,
          imageUrl:
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
        },
        {
          name: "Chicken Burger",
          description: "ক্রিসপি চিকেন প্যাটি আর মেয়োনেজ সসের বার্গার",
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
          description: "আম আর দইয়ের ঠান্ডা লাচ্ছি",
          price: 90,
          imageUrl:
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80",
        },
        {
          name: "Cold Coffee",
          description: "দুধ ও কফি দিয়ে তৈরি ঠান্ডা কফি",
          price: 120,
          imageUrl:
            "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
        },
      ],
    },
  ];

  for (const group of menuData) {
    // ক্যাটাগরি আগে থাকলে সেটাই নেবে, না থাকলে নতুন বানাবে
    const category = await prisma.category.upsert({
      where: { name: group.category },
      update: {},
      create: { name: group.category },
    });

    for (const item of group.items) {
      // MenuItem-এ name unique না হওয়ায় আগে খুঁজে দেখি খাবারটা আছে কি না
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
    console.log(`🍽️  ক্যাটাগরি "${group.category}": ${group.items.length}টা খাবার`);
  }

  console.log("✅ Seed সম্পন্ন!");
}

main()
  .catch((error) => {
    console.error("❌ Seed-এ সমস্যা হয়েছে:", error);
    process.exit(1);
  })
  .finally(async () => {
    // কাজ শেষে ডাটাবেস কানেকশন বন্ধ করা জরুরি, নইলে স্ক্রিপ্ট ঝুলে থাকবে
    await prisma.$disconnect();
  });
