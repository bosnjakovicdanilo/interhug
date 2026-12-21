// Upravljanje katalogom iz admin panela (zadatak 20): proizvodi, varijante i povezani proizvodi.
// Za razliku od lib/katalog.ts (javna prodavnica), ovde se vide i sakriveni proizvodi.
import { type AnyColumn, and, asc, desc, eq, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { fail } from "@/lib/api";
import { kategorija, proizvod, proizvodVeza, varijanta } from "@/db/schema";
import { normalizuj } from "@/lib/katalog";
import {
  napraviSku,
  type PodaciProizvoda,
  type PodaciVarijante,
  type PodaciVeza,
} from "@/lib/validacija-katalog";

// Greška koju API ruta pretvara u odgovor: { error: { code, message } } sa datim statusom.
export class GreskaKataloga extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const NEMA_PROIZVODA = () => new GreskaKataloga("NOT_FOUND", "Proizvod nije pronađen.", 404);

// Postgres kodovi: 23505 = duplikat (unique), 23503 = zapis se koristi negde drugde (strani ključ).
function pgKod(g: unknown) {
  const e = g as { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } };
  return { kod: e?.code ?? e?.cause?.code, ogranicenje: e?.constraint ?? e?.cause?.constraint ?? "" };
}

function prevediGresku(g: unknown): never {
  const { kod, ogranicenje } = pgKod(g);
  if (kod === "23505") {
    if (ogranicenje.includes("slug")) throw new GreskaKataloga("SLUG_ZAUZET", "Proizvod sa ovim slugom već postoji.", 409);
    if (ogranicenje.includes("sifra")) throw new GreskaKataloga("SIFRA_ZAUZETA", "Proizvod sa ovom šifrom već postoji.", 409);
    if (ogranicenje.includes("sku") || ogranicenje.includes("velicina_boja")) {
      throw new GreskaKataloga("VARIJANTA_POSTOJI", "Ova veličina u ovoj boji već postoji.", 409);
    }
    throw new GreskaKataloga("KONFLIKT", "Takav zapis već postoji.", 409);
  }
  throw g;
}

// ---------- Čitanje ----------

export type StatusFiltera = "svi" | "aktivni" | "sakriveni";

export async function listaZaAdmin({ q, status }: { q?: string; status: StatusFiltera }) {
  const uslovi = [];
  if (status === "aktivni") uslovi.push(eq(proizvod.aktivan, true));
  if (status === "sakriveni") uslovi.push(eq(proizvod.aktivan, false));
  if (q) {
    const rec = `%${normalizuj(q).replace(/[\\%_]/g, (z) => `\\${z}`)}%`;
    const norm = (kol: AnyColumn) =>
      sql`replace(translate(lower(${kol}), 'čćšžđ', 'ccszd'), 'dj', 'd') like ${rec}`;
    uslovi.push(or(norm(proizvod.naziv), norm(proizvod.sifra), norm(proizvod.slug))!);
  }

  return db
    .select({
      id: proizvod.id,
      slug: proizvod.slug,
      sifra: proizvod.sifra,
      naziv: proizvod.naziv,
      cena: proizvod.cena,
      slika: sql<string | null>`${proizvod.slike}[1]`,
      aktivan: proizvod.aktivan,
      istaknut: proizvod.istaknut,
      kategorija: kategorija.naziv,
      brojVarijanti: sql<number>`(select count(*)::int from ${varijanta} where ${varijanta.proizvodId} = ${proizvod.id})`,
      ukupnaZaliha: sql<number>`(select coalesce(sum(${varijanta.zaliha}), 0)::int from ${varijanta} where ${varijanta.proizvodId} = ${proizvod.id})`,
    })
    .from(proizvod)
    .innerJoin(kategorija, eq(proizvod.kategorijaId, kategorija.id))
    .where(uslovi.length ? and(...uslovi) : undefined)
    .orderBy(desc(proizvod.aktivan), asc(proizvod.sifra));
}

export type ProizvodUAdminListi = Awaited<ReturnType<typeof listaZaAdmin>>[number];

export async function proizvodZaAdmin(id: string) {
  const p = await db.query.proizvod.findFirst({ where: eq(proizvod.id, id) });
  if (!p) return null;

  const [varijante, veze] = await Promise.all([
    db
      .select({ id: varijanta.id, sku: varijanta.sku, velicina: varijanta.velicina, boja: varijanta.boja, zaliha: varijanta.zaliha })
      .from(varijanta)
      .where(eq(varijanta.proizvodId, id))
      .orderBy(asc(varijanta.boja), asc(varijanta.velicina)),
    db
      .select({ tip: proizvodVeza.tip, povezanId: proizvodVeza.povezanId })
      .from(proizvodVeza)
      .where(eq(proizvodVeza.proizvodId, id)),
  ]);

  return {
    ...p,
    varijante,
    veze: {
      upsell: veze.filter((v) => v.tip === "UPSELL").map((v) => v.povezanId),
      crossSell: veze.filter((v) => v.tip === "CROSS_SELL").map((v) => v.povezanId),
    },
  };
}

export type ProizvodZaAdmin = NonNullable<Awaited<ReturnType<typeof proizvodZaAdmin>>>;

// Kratka lista svih proizvoda, za biranje povezanih proizvoda.
export async function sviProizvodiUkratko() {
  return db
    .select({ id: proizvod.id, sifra: proizvod.sifra, naziv: proizvod.naziv, cena: proizvod.cena, aktivan: proizvod.aktivan })
    .from(proizvod)
    .orderBy(asc(proizvod.sifra));
}

export async function kategorijeZaAdmin() {
  return db.select({ id: kategorija.id, naziv: kategorija.naziv }).from(kategorija).orderBy(asc(kategorija.naziv));
}

export async function pregledKataloga() {
  const [r] = await db
    .select({
      ukupno: sql<number>`count(*)::int`,
      aktivnih: sql<number>`count(*) filter (where ${proizvod.aktivan})::int`,
      istaknutih: sql<number>`count(*) filter (where ${proizvod.aktivan} and ${proizvod.istaknut})::int`,
    })
    .from(proizvod);
  const [z] = await db
    .select({
      nemaNaStanju: sql<number>`count(*) filter (where ${varijanta.zaliha} = 0)::int`,
      malo: sql<number>`count(*) filter (where ${varijanta.zaliha} between 1 and 5)::int`,
    })
    .from(varijanta);
  return { ...r, ...z };
}

// ---------- Proizvod: pravljenje, izmena, brisanje ----------

async function proveriKategoriju(kategorijaId: string) {
  const [k] = await db.select({ id: kategorija.id }).from(kategorija).where(eq(kategorija.id, kategorijaId)).limit(1);
  if (!k) throw new GreskaKataloga("VALIDATION_ERROR", "Izabrana kategorija ne postoji.", 400);
}

export async function napraviProizvod(podaci: PodaciProizvoda) {
  await proveriKategoriju(podaci.kategorijaId);
  try {
    const [novi] = await db.insert(proizvod).values(podaci).returning({ id: proizvod.id, slug: proizvod.slug });
    return novi;
  } catch (g) {
    prevediGresku(g);
  }
}

export async function izmeniProizvod(id: string, podaci: PodaciProizvoda) {
  await proveriKategoriju(podaci.kategorijaId);
  const postojeci = await proizvodZaAdmin(id);
  if (!postojeci) throw NEMA_PROIZVODA();

  // Varijante moraju da prate boje proizvoda: boja se ne sklanja dok ima varijanti.
  const naziviBoja = new Set(podaci.boje.map((b) => b.naziv));
  const bezBoje = [...new Set(postojeci.varijante.map((v) => v.boja))].filter((b) => !naziviBoja.has(b));
  if (bezBoje.length) {
    throw new GreskaKataloga(
      "BOJA_U_UPOTREBI",
      `Boja „${bezBoje.join("“, „")}“ ima varijante. Prvo obriši te varijante, pa ukloni boju.`,
      409,
    );
  }

  try {
    return await db.transaction(async (tx) => {
      const [izmenjen] = await tx
        .update(proizvod)
        .set(podaci)
        .where(eq(proizvod.id, id))
        .returning({ id: proizvod.id, slug: proizvod.slug });

      // Promenjena šifra menja i SKU svih varijanti, da ostanu usklađeni.
      if (podaci.sifra !== postojeci.sifra) {
        for (const v of postojeci.varijante) {
          await tx.update(varijanta).set({ sku: napraviSku(podaci.sifra, v.velicina, v.boja) }).where(eq(varijanta.id, v.id));
        }
      }
      return izmenjen;
    });
  } catch (g) {
    prevediGresku(g);
  }
}

export async function obrisiProizvod(id: string) {
  try {
    const obrisani = await db.delete(proizvod).where(eq(proizvod.id, id)).returning({ id: proizvod.id });
    if (!obrisani.length) throw NEMA_PROIZVODA();
  } catch (g) {
    if (g instanceof GreskaKataloga) throw g;
    if (pgKod(g).kod === "23503") {
      // Kad stignu porudžbine (zadatak 21), prodat proizvod ne sme da se obriše.
      throw new GreskaKataloga(
        "PROIZVOD_U_UPOTREBI",
        "Proizvod se koristi u porudžbinama i ne može da se obriše. Sakrij ga umesto toga.",
        409,
      );
    }
    throw g;
  }
}

// ---------- Varijante ----------

export async function dodajVarijantu(proizvodId: string, podaci: PodaciVarijante) {
  const p = await proizvodZaAdmin(proizvodId);
  if (!p) throw NEMA_PROIZVODA();
  if (!p.boje.some((b) => b.naziv === podaci.boja)) {
    throw new GreskaKataloga("VALIDATION_ERROR", `Boja „${podaci.boja}“ nije među bojama proizvoda.`, 400);
  }
  try {
    const [nova] = await db
      .insert(varijanta)
      .values({ proizvodId, ...podaci, sku: napraviSku(p.sifra, podaci.velicina, podaci.boja) })
      .returning();
    return nova;
  } catch (g) {
    prevediGresku(g);
  }
}

export async function izmeniZalihu(varijantaId: string, zaliha: number) {
  const [v] = await db.update(varijanta).set({ zaliha }).where(eq(varijanta.id, varijantaId)).returning();
  if (!v) throw new GreskaKataloga("NOT_FOUND", "Varijanta nije pronađena.", 404);
  return v;
}

export async function obrisiVarijantu(varijantaId: string) {
  try {
    const obrisane = await db.delete(varijanta).where(eq(varijanta.id, varijantaId)).returning({ id: varijanta.id });
    if (!obrisane.length) throw new GreskaKataloga("NOT_FOUND", "Varijanta nije pronađena.", 404);
  } catch (g) {
    if (g instanceof GreskaKataloga) throw g;
    if (pgKod(g).kod === "23503") {
      throw new GreskaKataloga(
        "VARIJANTA_U_UPOTREBI",
        "Varijanta se koristi u porudžbinama i ne može da se obriše. Postavi zalihu na 0.",
        409,
      );
    }
    throw g;
  }
}

// ---------- Povezani proizvodi ----------

// Zamenjuje sve veze proizvoda novim spiskom (upsell i cross-sell).
export async function postaviVeze(proizvodId: string, { upsell, crossSell }: PodaciVeza) {
  const sviId = [...new Set([...upsell, ...crossSell])];
  if (sviId.includes(proizvodId)) {
    throw new GreskaKataloga("VALIDATION_ERROR", "Proizvod ne može biti povezan sam sa sobom.", 400);
  }

  const [p] = await db.select({ id: proizvod.id }).from(proizvod).where(eq(proizvod.id, proizvodId)).limit(1);
  if (!p) throw NEMA_PROIZVODA();
  if (sviId.length) {
    const postoje = await db
      .select({ id: proizvod.id })
      .from(proizvod)
      .where(and(inArray(proizvod.id, sviId), ne(proizvod.id, proizvodId)));
    if (postoje.length !== sviId.length) {
      throw new GreskaKataloga("VALIDATION_ERROR", "Neki od izabranih proizvoda ne postoje.", 400);
    }
  }

  await db.transaction(async (tx) => {
    await tx.delete(proizvodVeza).where(eq(proizvodVeza.proizvodId, proizvodId));
    const redovi = [
      ...upsell.map((povezanId) => ({ proizvodId, povezanId, tip: "UPSELL" as const })),
      ...crossSell.map((povezanId) => ({ proizvodId, povezanId, tip: "CROSS_SELL" as const })),
    ];
    if (redovi.length) await tx.insert(proizvodVeza).values(redovi);
  });
  return { upsell, crossSell };
}

// Za API rute: GreskaKataloga postaje odgovor sa njenim statusom, sve ostalo je 500.
export function odgovorNaGresku(g: unknown, sta: string) {
  if (g instanceof GreskaKataloga) return fail(g.code, g.message, g.status);
  console.error(`Greška pri radu sa katalogom (${sta}):`, g);
  return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
}

// Telo zahteva kao JSON, ili null ako nije ispravan JSON.
export async function citajJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
