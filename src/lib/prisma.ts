// Prisma Client একবারই তৈরি করা হয়, তারপর পুরো অ্যাপে সেটাই বারবার ব্যবহার হয়।
// Next.js-এর dev mode-এ ফাইল বদলালে কোড বারবার রিলোড হয়; তাই globalThis-এ
// ক্লায়েন্টটা রাখি যাতে বারবার নতুন কানেকশন না খোলে।

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
