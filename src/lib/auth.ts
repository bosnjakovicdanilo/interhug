import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { db } from "@/db";
import { korisnik, type Uloga } from "@/db/schema";

// Sesija: JWT u httpOnly kolačiću "auth".
export const AUTH_COOKIE = "auth";
const SEDAM_DANA = 60 * 60 * 24 * 7;

export type AuthPayload = {
  id: string;
  email: string;
  ime: string;
  uloga: Uloga;
};

// Polja korisnika koja smeju da se vrate klijentu (nikad lozinkaHes).
export const javnaPoljaKorisnika = {
  id: korisnik.id,
  ime: korisnik.ime,
  prezime: korisnik.prezime,
  email: korisnik.email,
  uloga: korisnik.uloga,
  aktivan: korisnik.aktivan,
  datumKreiranja: korisnik.datumKreiranja,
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

// Podaci iz tokena, bez upita u bazu. Za brze provere.
export async function getSession(): Promise<AuthPayload | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return token ? verifyAuthToken(token) : null;
}

// Trenutni korisnik iz baze: null ako nije prijavljen, ne postoji ili je deaktiviran.
export async function getCurrentUser() {
  const sesija = await getSession();
  if (!sesija) return null;
  const [k] = await db
    .select(javnaPoljaKorisnika)
    .from(korisnik)
    .where(eq(korisnik.id, sesija.id))
    .limit(1);
  if (!k || !k.aktivan) return null;
  return k;
}
