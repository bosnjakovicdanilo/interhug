// Lista želja (zadatak 24). Samo za prijavljenog kupca: lista se čuva u bazi, pa je ista na svakom uređaju.
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { proizvod, stavkaListeZelja, varijanta, type Velicina } from "@/db/schema";

export const MAKS_NA_LISTI = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{1,160}$/;

export type VarijantaNaListi = { id: string; velicina: Velicina; boja: string; zaliha: number };

export type StavkaNaListi = {
  proizvodId: string;
  slug: string;
  naziv: string;
  sifra: string;
  cena: number;
  slika: string | null;
  aktivan: boolean; // false: proizvod se više ne prodaje
  naStanju: boolean;
  varijante: VarijantaNaListi[]; // samo za aktivan proizvod, za izbor veličine pri dodavanju u korpu
  datumDodavanja: Date;
};

// Proizvod se zadaje kao ID (UUID) ili slug.
export function uslovProizvoda(kljuc: string) {
  if (UUID.test(kljuc)) return eq(proizvod.id, kljuc.toLowerCase());
  if (SLUG.test(kljuc)) return eq(proizvod.slug, kljuc);
  return null;
}

export async function listaZelja(korisnikId: string): Promise<StavkaNaListi[]> {
  const redovi = await db
    .select({
      proizvodId: proizvod.id,
      slug: proizvod.slug,
      naziv: proizvod.naziv,
      sifra: proizvod.sifra,
      cena: proizvod.cena,
      slike: proizvod.slike,
      aktivan: proizvod.aktivan,
      datumDodavanja: stavkaListeZelja.datumDodavanja,
    })
    .from(stavkaListeZelja)
    .innerJoin(proizvod, eq(proizvod.id, stavkaListeZelja.proizvodId))
    .where(eq(stavkaListeZelja.korisnikId, korisnikId))
    .orderBy(desc(stavkaListeZelja.datumDodavanja));

  const aktivni = redovi.filter((r) => r.aktivan).map((r) => r.proizvodId);
  const varijante = aktivni.length
    ? await db
        .select({ id: varijanta.id, proizvodId: varijanta.proizvodId, velicina: varijanta.velicina, boja: varijanta.boja, zaliha: varijanta.zaliha })
        .from(varijanta)
        .where(inArray(varijanta.proizvodId, aktivni))
        // Enum se u Postgres-u sortira redom kako je zadat (XS, S, M, ...), ne abecedno.
        .orderBy(asc(varijanta.velicina), asc(varijanta.boja))
    : [];

  return redovi.map(({ slike, ...r }) => {
    const svoje = r.aktivan
      ? varijante.filter((v) => v.proizvodId === r.proizvodId).map((v) => ({ id: v.id, velicina: v.velicina, boja: v.boja, zaliha: v.zaliha }))
      : [];
    return {
      ...r,
      slika: slike[0] ?? null,
      naStanju: svoje.some((v) => v.zaliha > 0),
      varijante: svoje,
    };
  });
}

export class GreskaListe extends Error {
  constructor(
    public code: "NOT_FOUND" | "LISTA_PUNA",
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

// Dodaje proizvod na listu. Ako je već tu, ništa se ne menja (idempotentno).
export async function dodajNaListu(korisnikId: string, kljuc: string) {
  const uslov = uslovProizvoda(kljuc);
  const [p] = uslov
    ? await db.select({ id: proizvod.id, slug: proizvod.slug }).from(proizvod).where(and(uslov, eq(proizvod.aktivan, true))).limit(1)
    : [];
  if (!p) throw new GreskaListe("NOT_FOUND", "Proizvod nije pronađen.", 404);

  const [{ broj }] = await db
    .select({ broj: sql<number>`count(*)::int` })
    .from(stavkaListeZelja)
    .where(eq(stavkaListeZelja.korisnikId, korisnikId));
  if (broj >= MAKS_NA_LISTI) {
    const [vec] = await db
      .select({ id: stavkaListeZelja.id })
      .from(stavkaListeZelja)
      .where(and(eq(stavkaListeZelja.korisnikId, korisnikId), eq(stavkaListeZelja.proizvodId, p.id)));
    if (!vec) throw new GreskaListe("LISTA_PUNA", `Na listi želja može biti najviše ${MAKS_NA_LISTI} proizvoda.`, 409);
  }

  const [nova] = await db
    .insert(stavkaListeZelja)
    .values({ korisnikId, proizvodId: p.id })
    .onConflictDoNothing({ target: [stavkaListeZelja.korisnikId, stavkaListeZelja.proizvodId] })
    .returning({ id: stavkaListeZelja.id });
  return { proizvodId: p.id, slug: p.slug, novo: !!nova };
}

// Uklanja proizvod sa liste. Vraća false ako ga nije bilo.
export async function ukloniSaListe(korisnikId: string, kljuc: string) {
  const uslov = uslovProizvoda(kljuc);
  if (!uslov) return false;
  const obrisano = await db
    .delete(stavkaListeZelja)
    .where(
      and(
        eq(stavkaListeZelja.korisnikId, korisnikId),
        inArray(stavkaListeZelja.proizvodId, db.select({ id: proizvod.id }).from(proizvod).where(uslov)),
      ),
    )
    .returning({ id: stavkaListeZelja.id });
  return obrisano.length > 0;
}
