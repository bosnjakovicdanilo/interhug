// Upiti nad katalogom (zadatak 13). Koriste ih API rute u app/api/products i app/api/categories,
// a mogu i serverske stranice direktno (bez HTTP poziva):
//   import { pretraziProizvode, parsirajFiltere } from "@/lib/katalog";
import { type AnyColumn, and, asc, count, desc, eq, gte, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  kategorija,
  proizvod,
  varijanta,
  velicinaEnum,
  type BojaProizvoda,
  type Proizvod,
  type Velicina,
} from "@/db/schema";
import type { RezultatProvere } from "@/lib/validacija";

// ---------- Tipovi odgovora ----------

export type KategorijaUKatalogu = { slug: string; naziv: string };

// Proizvod u listi (kartica u prodavnici, pretraga, početna).
export type ProizvodUListi = {
  id: string;
  slug: string;
  sifra: string;
  naziv: string;
  kratakOpis: string;
  cena: number;
  slika: string | null; // prva slika, za ProductCard
  slike: string[];
  kolekcija: string | null;
  kategorija: KategorijaUKatalogu;
  boje: BojaProizvoda[];
  velicine: Velicina[]; // veličine koje su na stanju, poređane XS → 2XL
  naStanju: boolean;
  istaknut: boolean;
  datumKreiranja: Date;
};

export type VarijantaProizvoda = {
  id: string;
  sku: string;
  velicina: Velicina;
  boja: string;
  zaliha: number;
};

// Proizvod na svojoj stranici: sve iz liste + opis, materijal i varijante.
export type ProizvodDetalji = ProizvodUListi & {
  opis: string;
  materijal: string | null;
  varijante: VarijantaProizvoda[];
};

export type KategorijaSaBrojem = KategorijaUKatalogu & { id: string; brojProizvoda: number };

export type DostupniFilteri = {
  velicine: Velicina[];
  boje: BojaProizvoda[];
  cena: { min: number; max: number } | null;
};

// ---------- Filteri iz URL-a ----------

export const SORTIRANJA = [
  "preporuceno", // istaknuti prvi, pa najnoviji
  "najnovije",
  "cena-rastuce",
  "cena-opadajuce",
  "naziv",
] as const;
export type Sortiranje = (typeof SORTIRANJA)[number];

export const PODRAZUMEVAN_LIMIT = 12;
export const MAKS_LIMIT = 48;

export type FilteriKataloga = {
  q?: string;
  kategorije: string[]; // slugovi
  velicine: Velicina[];
  boje: string[]; // nazivi boja, npr. "Bež"
  cenaOd?: number;
  cenaDo?: number;
  kolekcija?: string;
  istaknut?: boolean;
  naStanju: boolean;
  sort: Sortiranje;
  page: number;
  limit: number;
};

const SVE_VELICINE = velicinaEnum.enumValues;

// Vrednosti mogu da dođu ponovljene (?velicina=M&velicina=L) ili odvojene zarezom (?velicina=M,L).
function lista(params: URLSearchParams, kljuc: string) {
  return params
    .getAll(kljuc)
    .flatMap((v) => v.split(","))
    .map((v) => v.trim())
    .filter(Boolean);
}

function ceoBroj(vrednost: string | null, naziv: string, min: number): RezultatProvere<number | undefined> {
  if (vrednost === null || vrednost.trim() === "") return { ok: true, podaci: undefined };
  const broj = Number(vrednost);
  if (!Number.isInteger(broj) || broj < min) {
    return { ok: false, poruka: `Parametar „${naziv}“ mora biti ceo broj, najmanje ${min}.` };
  }
  return { ok: true, podaci: broj };
}

function daNe(vrednost: string | null): boolean | undefined {
  if (vrednost === null) return undefined;
  return ["1", "true", "da"].includes(vrednost.trim().toLowerCase());
}

export function parsirajFiltere(params: URLSearchParams): RezultatProvere<FilteriKataloga> {
  const q = params.get("q")?.trim() || undefined;
  if (q && q.length > 100) return { ok: false, poruka: "Pretraga može imati najviše 100 znakova." };

  const velicine = lista(params, "velicina").map((v) => v.toUpperCase());
  const nepoznata = velicine.find((v) => !(SVE_VELICINE as readonly string[]).includes(v));
  if (nepoznata) {
    return { ok: false, poruka: `Nepoznata veličina „${nepoznata}“. Dozvoljeno: ${SVE_VELICINE.join(", ")}.` };
  }

  const cenaOd = ceoBroj(params.get("cenaOd"), "cenaOd", 0);
  if (!cenaOd.ok) return cenaOd;
  const cenaDo = ceoBroj(params.get("cenaDo"), "cenaDo", 0);
  if (!cenaDo.ok) return cenaDo;
  if (cenaOd.podaci !== undefined && cenaDo.podaci !== undefined && cenaOd.podaci > cenaDo.podaci) {
    return { ok: false, poruka: "„cenaOd“ ne može biti veća od „cenaDo“." };
  }

  const sort = (params.get("sort")?.trim() || "preporuceno") as Sortiranje;
  if (!SORTIRANJA.includes(sort)) {
    return { ok: false, poruka: `Nepoznato sortiranje „${sort}“. Dozvoljeno: ${SORTIRANJA.join(", ")}.` };
  }

  const page = ceoBroj(params.get("page"), "page", 1);
  if (!page.ok) return page;
  const limit = ceoBroj(params.get("limit"), "limit", 1);
  if (!limit.ok) return limit;
  if (limit.podaci !== undefined && limit.podaci > MAKS_LIMIT) {
    return { ok: false, poruka: `Parametar „limit“ može biti najviše ${MAKS_LIMIT}.` };
  }

  return {
    ok: true,
    podaci: {
      q,
      kategorije: lista(params, "kategorija").map((k) => k.toLowerCase()),
      velicine: velicine as Velicina[],
      boje: lista(params, "boja"),
      cenaOd: cenaOd.podaci,
      cenaDo: cenaDo.podaci,
      kolekcija: params.get("kolekcija")?.trim() || undefined,
      istaknut: daNe(params.get("istaknut")),
      naStanju: daNe(params.get("naStanju")) ?? false,
      sort,
      page: page.podaci ?? 1,
      limit: limit.podaci ?? PODRAZUMEVAN_LIMIT,
    },
  };
}

// ---------- Pretraga bez obzira na velika slova i kvačice ----------
// „zagrli“ nalazi „Zagrli se“, „bez“ nalazi „Bež“, „carape“ nalazi „Čarape“.

const SA_KVACICAMA = "čćšžđ";
const BEZ_KVACICA = "ccszd";

export function normalizuj(tekst: string) {
  return tekst
    .toLowerCase()
    .replace(/dž/g, "dz")
    .replace(/dj/g, "d")
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .replace(/đ/g, "d");
}

function normalizovanSql(kolona: AnyColumn | SQL) {
  // „dj“ se u bazi svodi na „d“, isto kao u normalizuj(), pa „djak“ i „đak“ daju isto.
  return sql`replace(translate(lower(coalesce(${kolona}, '')), ${SA_KVACICAMA}, ${BEZ_KVACICA}), 'dj', 'd')`;
}

// % i _ su džokeri u LIKE, pa se u unosu korisnika moraju izbeći.
function zaLike(rec: string) {
  return `%${rec.replace(/[\\%_]/g, (z) => `\\${z}`)}%`;
}

function uslovPretrage(q: string): SQL | undefined {
  const reci = normalizuj(q).split(/\s+/).filter(Boolean).slice(0, 8);
  if (reci.length === 0) return undefined;
  const polja = [
    proizvod.naziv,
    proizvod.kratakOpis,
    proizvod.opis,
    proizvod.kolekcija,
    proizvod.sifra,
    kategorija.naziv,
  ];
  // Svaka reč mora da se nađe bar u jednom polju.
  return and(
    ...reci.map((rec) => or(...polja.map((p) => sql`${normalizovanSql(p)} like ${zaLike(rec)}`))),
  );
}

// ---------- Upiti ----------

function uslovi(f: FilteriKataloga): SQL | undefined {
  const u: (SQL | undefined)[] = [eq(proizvod.aktivan, true)];

  if (f.q) u.push(uslovPretrage(f.q));
  if (f.kategorije.length) u.push(inArray(kategorija.slug, f.kategorije));
  if (f.cenaOd !== undefined) u.push(gte(proizvod.cena, f.cenaOd));
  if (f.cenaDo !== undefined) u.push(lte(proizvod.cena, f.cenaDo));
  if (f.kolekcija) u.push(sql`lower(${proizvod.kolekcija}) = lower(${f.kolekcija})`);
  if (f.istaknut !== undefined) u.push(eq(proizvod.istaknut, f.istaknut));

  // Veličina, boja i stanje se proveravaju na istoj varijanti:
  // „M i Crna“ znači da postoji crna majica u M, a ne bilo šta crno i bilo šta u M.
  if (f.velicine.length || f.boje.length || f.naStanju) {
    const v: SQL[] = [sql`${varijanta.proizvodId} = ${proizvod.id}`];
    if (f.velicine.length) v.push(inArray(varijanta.velicina, f.velicine));
    if (f.boje.length) {
      v.push(
        or(...f.boje.map((b) => sql`${normalizovanSql(varijanta.boja)} = ${normalizuj(b)}`))!,
      );
    }
    if (f.naStanju) v.push(sql`${varijanta.zaliha} > 0`);
    u.push(sql`exists (select 1 from ${varijanta} where ${and(...v)})`);
  }

  return and(...u);
}

function redosled(sort: Sortiranje) {
  switch (sort) {
    case "najnovije":
      return [desc(proizvod.datumKreiranja), asc(proizvod.naziv)];
    case "cena-rastuce":
      return [asc(proizvod.cena), asc(proizvod.naziv)];
    case "cena-opadajuce":
      return [desc(proizvod.cena), asc(proizvod.naziv)];
    case "naziv":
      return [asc(proizvod.naziv)];
    case "preporuceno":
      return [desc(proizvod.istaknut), desc(proizvod.datumKreiranja), asc(proizvod.naziv)];
  }
}

const poljaListe = {
  id: proizvod.id,
  slug: proizvod.slug,
  sifra: proizvod.sifra,
  naziv: proizvod.naziv,
  kratakOpis: proizvod.kratakOpis,
  cena: proizvod.cena,
  slike: proizvod.slike,
  kolekcija: proizvod.kolekcija,
  boje: proizvod.boje,
  istaknut: proizvod.istaknut,
  datumKreiranja: proizvod.datumKreiranja,
  kategorijaSlug: kategorija.slug,
  kategorijaNaziv: kategorija.naziv,
};

type RedListe = Pick<
  Proizvod,
  "id" | "slug" | "sifra" | "naziv" | "kratakOpis" | "cena" | "slike" | "kolekcija" | "boje" | "istaknut" | "datumKreiranja"
> & { kategorijaSlug: string; kategorijaNaziv: string };

const poredakVelicina = (a: Velicina, b: Velicina) => SVE_VELICINE.indexOf(a) - SVE_VELICINE.indexOf(b);

// Veličine na stanju za više proizvoda odjednom (jedan upit umesto upita po proizvodu).
async function velicineNaStanju(ids: string[]) {
  const mapa = new Map<string, Set<Velicina>>();
  if (ids.length === 0) return mapa;
  const redovi = await db
    .select({ proizvodId: varijanta.proizvodId, velicina: varijanta.velicina })
    .from(varijanta)
    .where(and(inArray(varijanta.proizvodId, ids), sql`${varijanta.zaliha} > 0`));
  for (const r of redovi) {
    if (!mapa.has(r.proizvodId)) mapa.set(r.proizvodId, new Set());
    mapa.get(r.proizvodId)!.add(r.velicina);
  }
  return mapa;
}

function uListu(r: RedListe, velicine: Set<Velicina> | undefined): ProizvodUListi {
  const naStanju = [...(velicine ?? [])].sort(poredakVelicina);
  return {
    id: r.id,
    slug: r.slug,
    sifra: r.sifra,
    naziv: r.naziv,
    kratakOpis: r.kratakOpis,
    cena: r.cena,
    slika: r.slike[0] ?? null,
    slike: r.slike,
    kolekcija: r.kolekcija,
    kategorija: { slug: r.kategorijaSlug, naziv: r.kategorijaNaziv },
    boje: r.boje,
    velicine: naStanju,
    naStanju: naStanju.length > 0,
    istaknut: r.istaknut,
    datumKreiranja: r.datumKreiranja,
  };
}

export async function pretraziProizvode(f: FilteriKataloga) {
  const gde = uslovi(f);

  const [{ ukupno }] = await db
    .select({ ukupno: count() })
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .where(gde);

  const redovi = await db
    .select(poljaListe)
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .where(gde)
    .orderBy(...redosled(f.sort), asc(proizvod.id))
    .limit(f.limit)
    .offset((f.page - 1) * f.limit);

  const velicine = await velicineNaStanju(redovi.map((r) => r.id));

  return {
    proizvodi: redovi.map((r) => uListu(r, velicine.get(r.id))),
    meta: {
      page: f.page,
      limit: f.limit,
      total: ukupno,
      totalPages: Math.max(1, Math.ceil(ukupno / f.limit)),
    },
  };
}

// Aktivni proizvodi po id-u, istim redom kojim su traženi (povezani proizvodi, zadatak 18).
export async function proizvodiPoIdu(ids: string[]): Promise<ProizvodUListi[]> {
  if (ids.length === 0) return [];
  const redovi = await db
    .select(poljaListe)
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .where(and(inArray(proizvod.id, ids), eq(proizvod.aktivan, true)));
  const velicine = await velicineNaStanju(redovi.map((r) => r.id));
  return redovi.map((r) => uListu(r, velicine.get(r.id))).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

// Aktivan proizvod po slug-u, ili null.
export async function proizvodPoSlugu(slug: string): Promise<ProizvodDetalji | null> {
  const [r] = await db
    .select({ ...poljaListe, opis: proizvod.opis, materijal: proizvod.materijal })
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .where(and(eq(proizvod.slug, slug), eq(proizvod.aktivan, true)))
    .limit(1);
  if (!r) return null;

  const varijante = await db
    .select({
      id: varijanta.id,
      sku: varijanta.sku,
      velicina: varijanta.velicina,
      boja: varijanta.boja,
      zaliha: varijanta.zaliha,
    })
    .from(varijanta)
    .where(eq(varijanta.proizvodId, r.id));
  varijante.sort((a, b) => a.boja.localeCompare(b.boja, "sr") || poredakVelicina(a.velicina, b.velicina));

  const naStanju = new Set(varijante.filter((v) => v.zaliha > 0).map((v) => v.velicina));
  return { ...uListu(r, naStanju), opis: r.opis, materijal: r.materijal, varijante };
}

export async function sveKategorije(): Promise<KategorijaSaBrojem[]> {
  return db
    .select({
      id: kategorija.id,
      slug: kategorija.slug,
      naziv: kategorija.naziv,
      brojProizvoda: sql<number>`count(${proizvod.id})::int`,
    })
    .from(kategorija)
    .leftJoin(proizvod, and(eq(proizvod.kategorijaId, kategorija.id), eq(proizvod.aktivan, true)))
    .groupBy(kategorija.id)
    .orderBy(asc(kategorija.naziv));
}

// Sve veličine, boje i raspon cena u aktivnom katalogu, za prikaz filtera u prodavnici.
export async function dostupniFilteri(): Promise<DostupniFilteri> {
  const aktivni = await db
    .select({ id: proizvod.id, cena: proizvod.cena, boje: proizvod.boje })
    .from(proizvod)
    .where(eq(proizvod.aktivan, true));
  if (aktivni.length === 0) return { velicine: [], boje: [], cena: null };

  const velicine = await db
    .selectDistinct({ velicina: varijanta.velicina })
    .from(varijanta)
    .where(
      inArray(
        varijanta.proizvodId,
        aktivni.map((p) => p.id),
      ),
    );

  const boje = new Map<string, BojaProizvoda>();
  for (const p of aktivni) for (const b of p.boje) if (!boje.has(b.naziv)) boje.set(b.naziv, b);

  const cene = aktivni.map((p) => p.cena);
  return {
    velicine: velicine.map((v) => v.velicina).sort(poredakVelicina),
    boje: [...boje.values()].sort((a, b) => a.naziv.localeCompare(b.naziv, "sr")),
    cena: { min: Math.min(...cene), max: Math.max(...cene) },
  };
}
