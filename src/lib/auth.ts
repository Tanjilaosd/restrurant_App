// Auth.js (NextAuth v5) কনফিগারেশন।
// এখানে ঠিক করা হয়: কে লগইন করতে পারবে (Credentials provider), লগইন সফল হলে
// সেশনে কী তথ্য থাকবে (id, role), আর সেশন কোথায় রাখা হবে (JWT)।

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

// লগইন ফর্মের ইনপুট যাচাই করার নিয়ম
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  // পেজে বসানো লগইন সেশন JWT (cookie)-তে রাখা হবে, তাই ডাটাবেস adapter লাগছে না
  session: { strategy: "jwt" },

  // Auth.js-এর নিজের বানানো লগইন পেজের বদলে আমাদের নিজের /login পেজে পাঠাবে
  pages: { signIn: "/login" },

  providers: [
    Credentials({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      // authorize ফাংশনটি লগইন বাটনে চাপলে চলে।
      // ঠিক থাকলে user object রিটার্ন করে, নইলে null (তখন লগইন ব্যর্থ)।
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
        });
        if (!user) return null;

        const passwordCorrect = await bcrypt.compare(password, user.password);
        if (!passwordCorrect) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    // ১) authorize থেকে পাওয়া user-কে JWT টোকেনে বসাই (role সহ)
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },

    // ২) JWT থেকে তথ্য বের করে পেজ/API-তে session object বানাই
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "CUSTOMER" | "ADMIN";
      }
      return session;
    },
  },
});
