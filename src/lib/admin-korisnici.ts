// Upravljanje korisnicima u admin panelu (zadatak 27, samo ADMIN).
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { korisnik, porudzbina, ulogaEnum, type Uloga } from "@/db/schema";

export const ULOGE = ulogaEnum.enumValues;
export const PO_STRANI = 20;

export type FilterStatusa = "aktivni" | "neaktivni";

// Bez lozinkaHes: heš lozinke nikad ne izlazi iz baze.
const polja = {
  id: korisnik.id,
  ime: korisnik.ime,
  prezime: korisnik.prezime,
  email: korisnik.email,
  uloga: korisnik.uloga,
  aktivan: korisnik.aktivan,
  datumKreiranja: korisnik.datumKreiranja,
};

// % i _ iz pretrage se traže doslovno, ne kao džokeri.
const bezDzokera = (s: string) => s.replace(/[\\%_]/g, (z) => `\\${z}`);

export async function listaKorisnika(o: { q?: string; uloga?: Uloga; status?: FilterStatusa; page?: number }) {
  const uslovi: SQL[] = [];
  if (o.q) {
    const t = `%${bezDzokera(o.q)}%`;
    uslovi.push(
      or(ilike(korisnik.email, t), ilike(korisnik.ime, t), ilike(korisnik.prezime, t), ilike(sql`${korisnik.ime} || ' ' || ${korisnik.prezime}`, t))!,
    );
  }
  if (o.uloga) uslovi.push(eq(korisnik.uloga, o.uloga));
  if (o.status) uslovi.push(eq(korisnik.aktivan, o.status === "aktivni"));
  const gde = uslovi.length ? and(...uslovi) : undefined;
  const page = Math.max(1, o.page ?? 1);

  const brojPorudzbina = db
    .select({ korisnikId: porudzbina.korisnikId, broj: count().as("broj") })
    .from(porudzbina)
    .groupBy(porudzbina.korisnikId)
    .as("bp");

  const [lista, [{ total }]] = await Promise.all([
    db
      .select({ ...polja, brojPorudzbina: sql<number>`coalesce(${brojPorudzbina.broj}, 0)`.mapWith(Number) })
      .from(korisnik)
      .leftJoin(brojPorudzbina, eq(brojPorudzbina.korisnikId, korisnik.id))
      .where(gde)
      // Postgres sortira enum po redosledu iz šeme: ADMIN, MENADZER, KUPAC.
      .orderBy(asc(korisnik.uloga), desc(korisnik.datumKreiranja))
      .limit(PO_STRANI)
      .offset((page - 1) * PO_STRANI),
    db.select({ total: count() }).from(korisnik).where(gde),
  ]);
  return { korisnici: lista, meta: { total, page, totalPages: Math.max(1, Math.ceil(total / PO_STRANI)) } };
}

export async function brojPoUlozi() {
  const redovi = await db.select({ uloga: korisnik.uloga, broj: count() }).from(korisnik).groupBy(korisnik.uloga);
  return Object.fromEntries(ULOGE.map((u) => [u, redovi.find((r) => r.uloga === u)?.broj ?? 0])) as Record<Uloga, number>;
}

export async function korisnikZaAdmin(id: string) {
  const [k] = await db.select(polja).from(korisnik).where(eq(korisnik.id, id)).limit(1);
  return k ?? null;
}

// ---------- Izmena ----------

export type IzmenaKorisnika = { uloga?: Uloga; aktivan?: boolean };

export function proveriIzmenu(telo: unknown): { ok: true; podaci: IzmenaKorisnika } | { ok: false; poruka: string } {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  const t = telo as Record<string, unknown>;
  const podaci: IzmenaKorisnika = {};
  if (t.uloga !== undefined) {
    if (!ULOGE.includes(t.uloga as Uloga)) return { ok: false, poruka: `Uloga mora biti jedna od: ${ULOGE.join(", ")}.` };
    podaci.uloga = t.uloga as Uloga;
  }
  if (t.aktivan !== undefined) {
    if (typeof t.aktivan !== "boolean") return { ok: false, poruka: "Polje aktivan mora biti true ili false." };
    podaci.aktivan = t.aktivan;
  }
  if (podaci.uloga === undefined && podaci.aktivan === undefined) return { ok: false, poruka: "Pošaljite ulogu ili aktivan." };
  return { ok: true, podaci };
}

export class GreskaKorisnika extends Error {
  constructor(
    public code: "NOT_FOUND" | "SAMOG_SEBE" | "POSLEDNJI_ADMIN",
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

// Uloga i aktivnost se čitaju iz baze na svakom zahtevu (getCurrentUser), pa izmena važi odmah,
// bez čekanja da korisniku istekne kolačić.
export async function izmeniKorisnika(id: string, izmena: IzmenaKorisnika, adminId: string) {
  if (id === adminId) {
    if (izmena.aktivan === false) throw new GreskaKorisnika("SAMOG_SEBE", "Ne možete deaktivirati svoj nalog.", 400);
    if (izmena.uloga && izmena.uloga !== "ADMIN") throw new GreskaKorisnika("SAMOG_SEBE", "Ne možete sebi oduzeti ulogu administratora.", 400);
  }
  return db.transaction(async (tx) => {
    // Zaključavaju se svi aktivni admini, da dva istovremena zahteva ne bi skinula poslednja dva.
    const admini = await tx
      .select({ id: korisnik.id })
      .from(korisnik)
      .where(and(eq(korisnik.uloga, "ADMIN"), eq(korisnik.aktivan, true)))
      .for("update");
    const [stari] = await tx.select(polja).from(korisnik).where(eq(korisnik.id, id)).for("update");
    if (!stari) throw new GreskaKorisnika("NOT_FOUND", "Korisnik nije pronađen.", 404);

    const ostajeAdmin = (izmena.uloga ?? stari.uloga) === "ADMIN" && (izmena.aktivan ?? stari.aktivan);
    const jeAktivanAdmin = admini.some((a) => a.id === id);
    if (jeAktivanAdmin && !ostajeAdmin && admini.length <= 1) {
      throw new GreskaKorisnika("POSLEDNJI_ADMIN", "Ovo je poslednji aktivan administrator. Prvo postavite drugog.", 409);
    }
    const [k] = await tx.update(korisnik).set(izmena).where(eq(korisnik.id, id)).returning(polja);
    return k;
  });
}

