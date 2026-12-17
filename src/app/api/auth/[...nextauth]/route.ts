// Auth.js-এর সব লগইন/লগআউট রিকোয়েস্ট এই route-এ আসে।
// (যেমন: /api/auth/session, /api/auth/csrf, /api/auth/signin)
// আসল লজিক src/lib/auth.ts-এ; এখানে শুধু বাইরে দেখিয়ে দিচ্ছি।

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
