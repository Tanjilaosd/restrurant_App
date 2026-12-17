// Auth.js-এর ডিফল্ট User ও Session টাইপে আমাদের নিজের দুটো ফিল্ড (id, role) যোগ করছি।
// এভাবে না করলে TypeScript session.user.role চিনবে না।

import type { DefaultSession } from "next-auth";
import type { Role } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface User {
    role?: Role;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
  }
}
