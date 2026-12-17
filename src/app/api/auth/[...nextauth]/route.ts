// All Auth.js login/logout requests come to this route.
// (e.g. /api/auth/session, /api/auth/csrf, /api/auth/signin)
// The real logic is in src/lib/auth.ts; this file just exposes it.

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
