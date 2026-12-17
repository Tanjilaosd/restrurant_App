// Auth.js (NextAuth v5) configuration.
// Decides who can log in (Credentials provider), what the session holds
// (id, role), and where the session is stored (JWT).

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

// Validation rules for the login form
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  // The login session is stored in a JWT cookie, so no database adapter is needed
  session: { strategy: "jwt" },

  // Use our own /login page instead of Auth.js's built-in one
  pages: { signIn: "/login" },

  providers: [
    Credentials({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      // authorize() runs when the login button is pressed.
      // Returns a user object on success, null on failure.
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
    // 1) Put the user (including role) from authorize() into the JWT token
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },

    // 2) Build the session object for pages/API from the JWT
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "CUSTOMER" | "ADMIN";
      }
      return session;
    },
  },
});
