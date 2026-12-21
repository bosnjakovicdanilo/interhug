import jwt from "jsonwebtoken";
import type { Uloga } from "@/db/schema/korisnici";

// Samo rad sa JWT-om, bez baze i bez next/headers,
// da bi mogao da se koristi i u proxy.ts.

export const AUTH_COOKIE = "auth";
const SEDAM_DANA = 60 * 60 * 24 * 7;

export type AuthPayload = {
  id: string;
  email: string;
  ime: string;
  uloga: Uloga;
};

function tajna() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET nije postavljen u .env");
  return s;
}

export function signAuthToken(payload: AuthPayload) {
  const expiresIn = (process.env.JWT_EXPIRES || "7d") as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, tajna(), { algorithm: "HS256", expiresIn });
}

// Proverava potpis i rok važenja. Vraća null za bilo kakav neispravan token.
export function verifyAuthToken(token: string): AuthPayload | null {
  try {
    const p = jwt.verify(token, tajna(), { algorithms: ["HS256"] });
    if (typeof p !== "object" || !p.id || !p.email || !p.uloga) return null;
    return { id: p.id, email: p.email, ime: p.ime, uloga: p.uloga };
  } catch {
    return null;
  }
}

export function cookieOpts() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SEDAM_DANA,
  };
}
