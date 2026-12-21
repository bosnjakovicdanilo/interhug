import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { korisnik } from "@/db/schema";
import { fail, ok } from "@/lib/api";
import { AUTH_COOKIE, cookieOpts, signAuthToken } from "@/lib/auth";
import { proveriPrijavu } from "@/lib/validacija";

// Heš koji se poredi kad email ne postoji, da odgovor traje isto
// i da se po vremenu ne vidi koji emailovi imaju nalog.
const LAZNI_HES = bcrypt.hashSync("nepostojeca-lozinka", 10);
const POGRESNI_PODACI = "Pogrešan email ili lozinka.";

// POST /api/auth/login: proverava email i lozinku i postavlja kolačić sa JWT-om.
export async function POST(request: Request) {
  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.", 400);
  }

  const provera = proveriPrijavu(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  const { email, lozinka } = provera.podaci;

  try {
    const [k] = await db.select().from(korisnik).where(eq(korisnik.email, email)).limit(1);

    const ispravna = await bcrypt.compare(lozinka, k?.lozinkaHes ?? LAZNI_HES);
    if (!k || !ispravna) return fail("POGRESNI_PODACI", POGRESNI_PODACI, 401);

    if (!k.aktivan) {
      return fail("NALOG_DEAKTIVIRAN", "Nalog je deaktiviran. Obrati se podršci.", 403);
    }

    const token = signAuthToken({ id: k.id, email: k.email, ime: k.ime, uloga: k.uloga });
    (await cookies()).set(AUTH_COOKIE, token, cookieOpts());

    return ok({
      korisnik: {
        id: k.id,
        ime: k.ime,
        prezime: k.prezime,
        email: k.email,
        uloga: k.uloga,
        datumKreiranja: k.datumKreiranja,
      },
    });
  } catch (greska) {
    console.error("Greška pri prijavi:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
