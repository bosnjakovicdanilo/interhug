// Čitanje kataloga za stranice prodavnice (zadatak 15). Koristi upite iz lib/katalog.ts.
import { and, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { kategorija, proizvod, varijanta, velicinaEnum } from "@/db/schema";
import {
  dostupniFilteri,
  MAKS_LIMIT,
  normalizuj,
  parsirajFiltere,
  type DostupniFilteri,
  type FilteriKataloga,
} from "@/lib/katalog";
import { OZNAKA_KATALOGA, proizvodiIzKesa } from "@/lib/kes-kataloga";
import type { OpcijeFiltera, ProizvodURedu, StanjeFiltera } from "@/lib/prodavnica";

export type UpitIzUrla = Record<string, string | string[] | undefined>;

const PARAMETRI = ["velicina", "boja", "cenaOd", "cenaDo", "sort", "page"];

// Čita samo parametre koje stranica prikazuje. Kategorija dolazi iz putanje, a pretraga je na /pretraga.
export function filteriIzUrla(upit: UpitIzUrla, slugKategorije?: string) {
  const params = new URLSearchParams();
  for (const kljuc of PARAMETRI) {
    for (const vrednost of [upit[kljuc] ?? []].flat()) params.append(kljuc, vrednost);
  }

  const provera = parsirajFiltere(params);
  const rezultat = provera.ok ? provera : parsirajFiltere(new URLSearchParams());
  if (!rezultat.ok) throw new Error(rezultat.poruka);

  const filteri: FilteriKataloga = {
    ...rezultat.podaci,
    kategorije: slugKategorije ? [slugKategorije] : [],
    velicine: [...new Set(rezultat.podaci.velicine)],
    boje: [...new Set(rezultat.podaci.boje.map(normalizuj))],
    // Ko bira veličinu, traži nešto što može da kupi u toj veličini.
    naStanju: rezultat.podaci.velicine.length > 0,
  };
  const stanje: StanjeFiltera = {
    velicine: filteri.velicine,
    boje: filteri.boje,
    cenaOd: filteri.cenaOd,
    cenaDo: filteri.cenaDo,
    sort: filteri.sort,
  };
  return { filteri, stanje, ispravni: provera.ok };
}

// Isto što i dostupniFilteri(), ali samo za jednu kategoriju (da majice ne nude veličine čarapa).
async function dostupniUKategoriji(slug: string): Promise<DostupniFilteri> {
  const redovi = await db
    .select({ cena: proizvod.cena, boje: proizvod.boje, velicina: varijanta.velicina })
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .leftJoin(varijanta, eq(varijanta.proizvodId, proizvod.id))
    .where(and(eq(kategorija.slug, slug), eq(proizvod.aktivan, true)));
  if (redovi.length === 0) return { velicine: [], boje: [], cena: null };

  const velicine = new Set(redovi.map((r) => r.velicina));
  const boje = new Map(redovi.flatMap((r) => r.boje).map((b) => [b.naziv, b]));
  const cene = redovi.map((r) => r.cena);
  return {
    velicine: velicinaEnum.enumValues.filter((v) => velicine.has(v)),
    boje: [...boje.values()].sort((a, b) => a.naziv.localeCompare(b.naziv, "sr")),
    cena: { min: Math.min(...cene), max: Math.max(...cene) },
  };
}

export async function opcijeFiltera(slugKategorije?: string): Promise<OpcijeFiltera> {
  "use cache";
  cacheLife("minutes");
  cacheTag(OZNAKA_KATALOGA);
  const dostupni = await (slugKategorije ? dostupniUKategoriji(slugKategorije) : dostupniFilteri());
  return { ...dostupni, boje: dostupni.boje.map((b) => ({ ...b, vrednost: normalizuj(b.naziv) })) };
}

// Ako je u URL-u strana koja više ne postoji, prikazuje se poslednja.
export async function proizvodiZaStranu(filteri: FilteriKataloga) {
  const rezultat = await proizvodiIzKesa(filteri);
  const { page, totalPages } = rezultat.meta;
  return page > totalPages ? proizvodiIzKesa({ ...filteri, page: totalPages }) : rezultat;
}

// Svi proizvodi iz iste liste, ne samo sa jedne strane. Tim redom se listaju u prozoru proizvoda.
export async function redosledProizvoda(filteri?: FilteriKataloga): Promise<ProizvodURedu[]> {
  const { proizvodi } = await proizvodiIzKesa({ ...(filteri ?? filteriIzUrla({}).filteri), page: 1, limit: MAKS_LIMIT });
  return proizvodi.map(({ slug, naziv }) => ({ slug, naziv }));
}
