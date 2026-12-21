// Čitanje kataloga za naslove stranica i mapu sajta (zadaci 35 i 36).
import { asc, eq } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from "@/db";
import { kategorija, proizvod } from "@/db/schema";

// Stranice sa promenljivom adresom ne prave se pri buildu (build radi bez baze), nego posle prve posete.
// Next ipak traži bar jednu adresu; ova ne prolazi proveru sluga, pa se baza i ne pita.
export const ADRESA_ZA_BUILD = "_";

const SLUG = /^[a-z0-9-]{1,160}$/;

// Kešira se samo ono što ide u <head>. Cenu i zalihe stranica čita sveže.
export async function proizvodZaNaslov(slug: string) {
  "use cache";
  cacheLife("minutes");
  if (!SLUG.test(slug)) return null;
  const [p] = await db
    .select({
      naziv: proizvod.naziv,
      kratakOpis: proizvod.kratakOpis,
      slike: proizvod.slike,
      aktivan: proizvod.aktivan,
      kategorija: kategorija.naziv,
    })
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .where(eq(proizvod.slug, slug))
    .limit(1);
  return p?.aktivan ? p : null;
}

export async function kategorijaZaNaslov(slug: string) {
  "use cache";
  cacheLife("minutes");
  if (!SLUG.test(slug)) return null;
  const [k] = await db.select({ naziv: kategorija.naziv }).from(kategorija).where(eq(kategorija.slug, slug)).limit(1);
  return k ?? null;
}

export async function podaciZaMapuSajta() {
  const [kategorije, proizvodi] = await Promise.all([
    db.select({ slug: kategorija.slug }).from(kategorija).orderBy(asc(kategorija.naziv)),
    db
      .select({ slug: proizvod.slug, slike: proizvod.slike, datumKreiranja: proizvod.datumKreiranja })
      .from(proizvod)
      .where(eq(proizvod.aktivan, true))
      .orderBy(asc(proizvod.slug)),
  ]);
  return { kategorije, proizvodi };
}
