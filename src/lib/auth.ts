import { eq } from "drizzle-orm";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { korisnik, type Uloga } from "@/db/schema";
import { fail } from "@/lib/api";
import { AUTH_COOKIE, verifyAuthToken, type AuthPayload } from "@/lib/token";
import { imaPravo, putanjaBezPrava } from "@/lib/uloge";

export { AUTH_COOKIE, cookieOpts, signAuthToken, verifyAuthToken } from "@/lib/token";
export type { AuthPayload } from "@/lib/token";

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

export type TrenutniKorisnik = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

// Podaci iz tokena, bez upita u bazu. Za brze provere.
export async function getSession(): Promise<AuthPayload | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;
  // Provera roka tokena čita trenutno vreme. Sa Cache Components to mora
  // da se desi u vreme zahteva, a ne pri prerenderovanju.
  await io();
  return verifyAuthToken(token);
}

// Trenutni korisnik iz baze: null ako nije prijavljen, ne postoji ili je deaktiviran.
// Uloga se uvek čita iz baze, pa promena uloge važi odmah.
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

// ---------- API rute ----------
// Upotreba:
//   const r = await requireRole("ADMIN", "MENADZER");
//   if (r.odgovor) return r.odgovor;
//   const korisnik = r.korisnik;

type RezultatProvere =
  | { korisnik: TrenutniKorisnik; odgovor?: undefined }
  | { korisnik?: undefined; odgovor: Response };

export async function requireUser(): Promise<RezultatProvere> {
  const k = await getCurrentUser();
  if (!k) return { odgovor: fail("NIJE_PRIJAVLJEN", "Morate biti prijavljeni.", 401) };
  return { korisnik: k };
}

export async function requireRole(...uloge: Uloga[]): Promise<RezultatProvere> {
  const r = await requireUser();
  if (r.odgovor) return r;
  if (!imaPravo(r.korisnik.uloga, uloge)) {
    return { odgovor: fail("NEMA_PRAVO", "Nemate pravo pristupa.", 403) };
  }
  return r;
}

// ---------- Server stranice ----------
// Upotreba u page.tsx:
//   const korisnik = await zahtevajUlogu("/admin/korisnici", "ADMIN");
// Neprijavljen ide na /prijava?sledeca=..., a bez prava na / (ili /admin).
// Pošto je uključen cacheComponents, stranica koja ovo koristi treba da ima
// `export const instant = false` (ili da sadržaj stavi u <Suspense>),
// inače Next u dev modu prijavi „runtime data during prerendering".
export async function zahtevajUlogu(
  putanja: string,
  ...uloge: Uloga[]
): Promise<TrenutniKorisnik> {
  const k = await getCurrentUser();
  if (!k) redirect(`/prijava?sledeca=${encodeURIComponent(putanja)}`);
  if (!imaPravo(k.uloga, uloge)) redirect(putanjaBezPrava(k.uloga, putanja));
  return k;
}
