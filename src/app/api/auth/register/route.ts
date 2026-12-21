import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { korisnik } from "@/db/schema";
import { fail, ok } from "@/lib/api";
import { proveriRegistraciju } from "@/lib/validacija";

// Postgres kod za narušen unique constraint. Drizzle ga nekad umotava u `cause`.
function jeDupliEmail(greska: unknown) {
  const g = greska as { code?: string; cause?: { code?: string } };
  return g?.code === "23505" || g?.cause?.code === "23505";
}

const EMAIL_ZAUZET = "Nalog sa ovim emailom već postoji.";

// POST /api/auth/register: pravi novi nalog. Uloga je uvek KUPAC.
export async function POST(request: Request) {
  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.", 400);
  }

  const provera = proveriRegistraciju(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  const { ime, prezime, email, lozinka } = provera.podaci;

  try {
    const postojeci = await db
      .select({ id: korisnik.id })
      .from(korisnik)
      .where(eq(korisnik.email, email))
      .limit(1);
    if (postojeci.length > 0) return fail("EMAIL_ZAUZET", EMAIL_ZAUZET, 409);

    const lozinkaHes = await bcrypt.hash(lozinka, 10);

    // Uloga se namerno ne čita iz tela zahteva, pa ostaje podrazumevana (KUPAC).
    const [novi] = await db
      .insert(korisnik)
      .values({ ime, prezime, email, lozinkaHes })
      .returning({
        id: korisnik.id,
        ime: korisnik.ime,
        prezime: korisnik.prezime,
        email: korisnik.email,
        uloga: korisnik.uloga,
        datumKreiranja: korisnik.datumKreiranja,
      });

    return ok(novi, { status: 201 });
  } catch (greska) {
    // Dva zahteva sa istim emailom u isto vreme: drugi padne na unique ograničenju.
    if (jeDupliEmail(greska)) return fail("EMAIL_ZAUZET", EMAIL_ZAUZET, 409);
    console.error("Greška pri registraciji:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
