// Recenzije kupaca (zadatak 25). Oceniti može samo prijavljen kupac koji je poručio proizvod
// (porudžbina koja nije otkazana). Javno se vide samo objavljene recenzije.
import { and, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  korisnik,
  porudzbina,
  proizvod,
  recenzija,
  stavkaPorudzbine,
  type StatusRecenzije,
} from "@/db/schema";
import type { RezultatProvere } from "@/lib/validacija";

export const MAKS_KOMENTAR = 1000;
const SLUG = /^[a-z0-9-]{1,160}$/;

export type Ocena = { prosek: number; broj: number };

// Prosečna ocena za više proizvoda odjednom (za kartice). Proizvod bez recenzija nije u mapi.
export async function oceneProizvoda(proizvodIds: string[]): Promise<Map<string, Ocena>> {
  if (!proizvodIds.length) return new Map();
  const redovi = await db
    .select({
      proizvodId: recenzija.proizvodId,
      prosek: sql<string>`avg(${recenzija.ocena})`,
      broj: count(),
    })
    .from(recenzija)
    .where(and(inArray(recenzija.proizvodId, proizvodIds), eq(recenzija.status, "OBJAVLJENA")))
    .groupBy(recenzija.proizvodId);
  return new Map(redovi.map((r) => [r.proizvodId, { prosek: Math.round(Number(r.prosek) * 10) / 10, broj: r.broj }]));
}

export async function proizvodZaRecenzije(slug: string) {
  if (!SLUG.test(slug)) return null;
  const [p] = await db
    .select({ id: proizvod.id, naziv: proizvod.naziv })
    .from(proizvod)
    .where(and(eq(proizvod.slug, slug), eq(proizvod.aktivan, true)))
    .limit(1);
  return p ?? null;
}

// Ime za javni prikaz: „Kaća K.“
const imeAutora = sql<string>`${korisnik.ime} || ' ' || left(${korisnik.prezime}, 1) || '.'`;

export type JavnaRecenzija = {
  id: string;
  autor: string;
  ocena: number;
  komentar: string | null;
  datumKreiranja: Date;
  izmenjena: boolean;
};

export async function recenzijeProizvoda(proizvodId: string, strana: number, poStrani: number) {
  const uslov = and(eq(recenzija.proizvodId, proizvodId), eq(recenzija.status, "OBJAVLJENA"));
  const [lista, poOceniRedovi] = await Promise.all([
    db
      .select({
        id: recenzija.id,
        autor: imeAutora,
        ocena: recenzija.ocena,
        komentar: recenzija.komentar,
        datumKreiranja: recenzija.datumKreiranja,
        izmenjena: sql<boolean>`${recenzija.datumIzmene} > ${recenzija.datumKreiranja} + interval '1 minute'`,
      })
      .from(recenzija)
      .innerJoin(korisnik, eq(korisnik.id, recenzija.korisnikId))
      .where(uslov)
      .orderBy(desc(recenzija.datumKreiranja), desc(recenzija.id))
      .limit(poStrani)
      .offset((strana - 1) * poStrani),
    db.select({ ocena: recenzija.ocena, broj: count() }).from(recenzija).where(uslov).groupBy(recenzija.ocena),
  ]);

  const poOceni: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of poOceniRedovi) poOceni[r.ocena as 1] = r.broj;
  const broj = poOceniRedovi.reduce((z, r) => z + r.broj, 0);
  const zbir = poOceniRedovi.reduce((z, r) => z + r.ocena * r.broj, 0);
  return {
    lista: lista as JavnaRecenzija[],
    broj,
    prosek: broj ? Math.round((zbir / broj) * 10) / 10 : 0,
    poOceni,
  };
}

// Da li je korisnik poručio proizvod (bilo koja porudžbina koja nije otkazana).
export async function kupioProizvod(korisnikId: string, proizvodId: string) {
  const [red] = await db
    .select({ id: stavkaPorudzbine.id })
    .from(stavkaPorudzbine)
    .innerJoin(porudzbina, eq(porudzbina.id, stavkaPorudzbine.porudzbinaId))
    .where(
      and(
        eq(porudzbina.korisnikId, korisnikId),
        eq(stavkaPorudzbine.proizvodId, proizvodId),
        ne(porudzbina.status, "OTKAZANA"),
      ),
    )
    .limit(1);
  return !!red;
}

export async function mojaRecenzija(korisnikId: string, proizvodId: string) {
  const [r] = await db
    .select({
      id: recenzija.id,
      ocena: recenzija.ocena,
      komentar: recenzija.komentar,
      status: recenzija.status,
      datumKreiranja: recenzija.datumKreiranja,
    })
    .from(recenzija)
    .where(and(eq(recenzija.korisnikId, korisnikId), eq(recenzija.proizvodId, proizvodId)))
    .limit(1);
  return r ?? null;
}

export type PodaciRecenzije = { ocena: number; komentar: string | null };

export function proveriRecenziju(telo: unknown): RezultatProvere<PodaciRecenzije> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const { ocena, komentar } = telo as Record<string, unknown>;
  if (typeof ocena !== "number" || !Number.isInteger(ocena) || ocena < 1 || ocena > 5) {
    return { ok: false, poruka: "Izaberite ocenu od 1 do 5 zvezdica." };
  }
  if (komentar !== undefined && komentar !== null && typeof komentar !== "string") {
    return { ok: false, poruka: "Komentar mora biti tekst." };
  }
  const tekst = typeof komentar === "string" ? komentar.trim() : "";
  if (tekst.length > MAKS_KOMENTAR) {
    return { ok: false, poruka: `Komentar može imati najviše ${MAKS_KOMENTAR} znakova.` };
  }
  return { ok: true, podaci: { ocena, komentar: tekst || null } };
}

export class GreskaRecenzije extends Error {
  constructor(
    public code: "NIJE_KUPIO" | "VEC_POSTOJI" | "NOT_FOUND",
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function napraviRecenziju(korisnikId: string, proizvodId: string, podaci: PodaciRecenzije) {
  if (!(await kupioProizvod(korisnikId, proizvodId))) {
    throw new GreskaRecenzije("NIJE_KUPIO", "Ocenu mogu da ostave samo kupci koji su poručili ovaj proizvod.", 403);
  }
  const [nova] = await db
    .insert(recenzija)
    .values({ korisnikId, proizvodId, ...podaci })
    .onConflictDoNothing({ target: [recenzija.korisnikId, recenzija.proizvodId] })
    .returning();
  if (!nova) throw new GreskaRecenzije("VEC_POSTOJI", "Već ste ocenili ovaj proizvod. Možete da izmenite svoju recenziju.", 409);
  return nova;
}

// Izmena i brisanje: samo svoje recenzije. Sakrivena recenzija ostaje sakrivena i posle izmene.
export async function izmeniRecenziju(korisnikId: string, id: string, podaci: PodaciRecenzije) {
  const [r] = await db
    .update(recenzija)
    .set({ ...podaci, datumIzmene: new Date() })
    .where(and(eq(recenzija.id, id), eq(recenzija.korisnikId, korisnikId)))
    .returning();
  if (!r) throw new GreskaRecenzije("NOT_FOUND", "Recenzija nije pronađena.", 404);
  return r;
}

export async function obrisiRecenziju(korisnikId: string, id: string) {
  const r = await db
    .delete(recenzija)
    .where(and(eq(recenzija.id, id), eq(recenzija.korisnikId, korisnikId)))
    .returning({ id: recenzija.id });
  if (!r.length) throw new GreskaRecenzije("NOT_FOUND", "Recenzija nije pronađena.", 404);
}

// ---------- Admin ----------

export type FilterRecenzija = "sve" | "objavljene" | "skrivene";

export async function recenzijeZaAdmin(filter: FilterRecenzija = "sve") {
  const status: StatusRecenzije | null = filter === "objavljene" ? "OBJAVLJENA" : filter === "skrivene" ? "SKRIVENA" : null;
  return db
    .select({
      id: recenzija.id,
      ocena: recenzija.ocena,
      komentar: recenzija.komentar,
      status: recenzija.status,
      datumKreiranja: recenzija.datumKreiranja,
      proizvodNaziv: proizvod.naziv,
      proizvodSlug: proizvod.slug,
      autor: sql<string>`${korisnik.ime} || ' ' || ${korisnik.prezime}`,
      email: korisnik.email,
    })
    .from(recenzija)
    .innerJoin(proizvod, eq(proizvod.id, recenzija.proizvodId))
    .innerJoin(korisnik, eq(korisnik.id, recenzija.korisnikId))
    .where(status ? eq(recenzija.status, status) : undefined)
    .orderBy(desc(recenzija.datumKreiranja))
    .limit(200);
}

export async function postaviStatusRecenzije(id: string, status: StatusRecenzije) {
  const [r] = await db.update(recenzija).set({ status }).where(eq(recenzija.id, id)).returning({ id: recenzija.id, status: recenzija.status });
  return r ?? null;
}
