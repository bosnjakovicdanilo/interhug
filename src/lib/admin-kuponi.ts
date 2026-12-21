// Upravljanje kuponima u admin panelu (zadatak 23), za ADMIN i MENADZER.
import { and, desc, eq, ilike, isNotNull, isNull, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { kupon, type Kupon, type TipKupona } from "@/db/schema";
import { KOD_KUPONA, normalizujKod } from "@/lib/kuponi";
import type { RezultatProvere } from "@/lib/validacija";

export type VrstaKupona = "opsti" | "licni" | "svi";

export async function listaKupona({ vrsta = "opsti", q }: { vrsta?: VrstaKupona; q?: string } = {}) {
  const uslovi: SQL[] = [];
  if (vrsta === "opsti") uslovi.push(isNull(kupon.korisnikId));
  if (vrsta === "licni") uslovi.push(isNotNull(kupon.korisnikId));
  if (q) uslovi.push(ilike(kupon.kod, `%${q.replace(/[%_\\]/g, "\\$&")}%`));
  return db
    .select()
    .from(kupon)
    .where(uslovi.length ? and(...uslovi) : undefined)
    .orderBy(desc(kupon.datumKreiranja))
    .limit(200);
}

export type PodaciKupona = {
  kod: string;
  opis: string | null;
  tip: TipKupona;
  vrednost: number;
  minIznosPorudzbine: number;
  vaziOd: Date | null;
  vaziDo: Date | null;
  maxKoriscenja: number | null;
  maxPoKorisniku: number | null;
  aktivan: boolean;
};

const TIPOVI: TipKupona[] = ["PROCENAT", "IZNOS", "BESPLATNA_DOSTAVA"];

function ceoBroj(v: unknown): number | null | "greska" {
  if (v === undefined || v === null || v === "") return null;
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isInteger(n) ? n : "greska";
}

// Datum iz forme „2026-12-31“. Početak važi od ponoći, kraj do kraja dana.
function datum(v: unknown, krajDana: boolean): Date | null | "greska" {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return "greska";
  const d = new Date(`${v}T${krajDana ? "23:59:59" : "00:00:00"}`);
  return isNaN(d.getTime()) ? "greska" : d;
}

export function proveriKuponAdmin(telo: unknown): RezultatProvere<PodaciKupona> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const t = telo as Record<string, unknown>;

  const kod = typeof t.kod === "string" ? normalizujKod(t.kod) : "";
  if (!KOD_KUPONA.test(kod)) {
    return { ok: false, poruka: "Kod mora imati 3 do 40 znakova: slova bez kvačica, brojevi, - ili _." };
  }
  if (!TIPOVI.includes(t.tip as TipKupona)) return { ok: false, poruka: "Izaberite vrstu popusta." };
  const tip = t.tip as TipKupona;

  let vrednost = 0;
  if (tip !== "BESPLATNA_DOSTAVA") {
    const v = ceoBroj(t.vrednost);
    if (v === null || v === "greska") return { ok: false, poruka: "Vrednost popusta mora biti ceo broj." };
    if (tip === "PROCENAT" && (v < 1 || v > 100)) return { ok: false, poruka: "Procenat mora biti od 1 do 100." };
    if (tip === "IZNOS" && (v < 1 || v > 1_000_000)) return { ok: false, poruka: "Iznos popusta mora biti veći od 0." };
    vrednost = v;
  }

  const min = ceoBroj(t.minIznosPorudzbine);
  if (min === "greska" || (min !== null && min < 0)) return { ok: false, poruka: "Minimalan iznos mora biti 0 ili više." };
  const maxK = ceoBroj(t.maxKoriscenja);
  if (maxK === "greska" || (maxK !== null && maxK < 1)) return { ok: false, poruka: "Ukupan broj korišćenja mora biti bar 1 (ili prazno)." };
  const maxPK = ceoBroj(t.maxPoKorisniku);
  if (maxPK === "greska" || (maxPK !== null && maxPK < 1)) return { ok: false, poruka: "Broj korišćenja po kupcu mora biti bar 1 (ili prazno)." };

  const vaziOd = datum(t.vaziOd, false);
  const vaziDo = datum(t.vaziDo, true);
  if (vaziOd === "greska" || vaziDo === "greska") return { ok: false, poruka: "Datum nije ispravan." };
  if (vaziOd && vaziDo && vaziOd >= vaziDo) return { ok: false, poruka: "Datum početka mora biti pre datuma isteka." };

  let opis: string | null = null;
  if (typeof t.opis === "string" && t.opis.trim()) {
    opis = t.opis.trim();
    if (opis.length > 200) return { ok: false, poruka: "Opis može imati najviše 200 znakova." };
  }

  return {
    ok: true,
    podaci: {
      kod,
      opis,
      tip,
      vrednost,
      minIznosPorudzbine: min ?? 0,
      vaziOd,
      vaziDo,
      maxKoriscenja: maxK,
      maxPoKorisniku: maxPK,
      aktivan: t.aktivan === undefined ? true : t.aktivan === true,
    },
  };
}

export class KodZauzet extends Error {}

export async function napraviKupon(podaci: PodaciKupona, kreiraoId: string): Promise<Kupon> {
  const [nov] = await db
    .insert(kupon)
    .values({ ...podaci, kreiraoId })
    .onConflictDoNothing({ target: kupon.kod })
    .returning();
  if (!nov) throw new KodZauzet("Kupon sa tim kodom već postoji.");
  return nov;
}

// Uključivanje i isključivanje kupona (isključen kupon ne može da se iskoristi).
export async function postaviAktivan(id: string, aktivan: boolean): Promise<Kupon | null> {
  const [k] = await db.update(kupon).set({ aktivan }).where(eq(kupon.id, id)).returning();
  return k ?? null;
}
