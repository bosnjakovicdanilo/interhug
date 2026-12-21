import { cookies } from "next/headers";
import { ok } from "@/lib/api";
import { AUTH_COOKIE, cookieOpts } from "@/lib/auth";

// POST /api/auth/logout: briše kolačić sesije.
export async function POST() {
  (await cookies()).set(AUTH_COOKIE, "", { ...cookieOpts(), maxAge: 0 });
  return ok({ odjavljen: true });
}
