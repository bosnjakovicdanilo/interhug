// Nalog kupca (zadatak 26): izmena podataka, promena lozinke i lični kuponi.
import bcrypt from "bcrypt";
import { and, count, desc, eq, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { korisnik, kupon, porudzbina, stavkaListeZelja } from "@/db/schema";
import { AUTH_COOKIE, cookieOpts, javnaPoljaKorisnika, signAuthToken } from "@/lib/auth";
import { jeIspravanEmail, MIN_DUZINA_LOZINKE, tekst, type RezultatProvere } from "@/lib/validacija";

const BCRYPT_RUNDE = 10; // isto kao pri registraciji

// ---------- Validacija ----------

export type PodaciNaloga = { ime: string; prezime: string; email: string; lozinka: string | null };

export function proveriPodatkeNaloga(telo: unknown): RezultatProvere<PodaciNaloga> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const t = telo as Record<string, unknown>;
  const ime = tekst(t.ime);
  if (!ime) return { ok: false, poruka: "Ime je obavezno." };
  if (ime.length > 100) return { ok: false, poruka: "Ime može imati najviše 100 znakova." };
  const prezime = tekst(t.prezime);
  if (!prezime) return { ok: false, poruka: "Prezime je obavezno." };
  if (prezime.length > 100) return { ok: false, poruka: "Prezime može imati najviše 100 znakova." };
  const email = tekst(t.email)?.toLowerCase();
  if (!email) return { ok: false, poruka: "Email je obavezan." };
  if (email.length > 255 || !jeIspravanEmail(email)) return { ok: false, poruka: "Email nije u ispravnom formatu." };
  const lozinka = typeof t.lozinka === "string" && t.lozinka ? t.lozinka : null;
  return { ok: true, podaci: { ime, prezime, email, lozinka } };
}

export type PromenaLozinke = { staraLozinka: string; novaLozinka: string };

export function proveriPromenuLozinke(telo: unknown): RezultatProvere<PromenaLozinke> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const t = telo as Record<string, unknown>;
  const staraLozinka = typeof t.staraLozinka === "string" ? t.staraLozinka : "";
  if (!staraLozinka) return { ok: false, poruka: "Upišite trenutnu lozinku." };
  // Lozinka se ne trimuje: razmaci mogu biti deo lozinke.
  const novaLozinka = typeof t.novaLozinka === "string" ? t.novaLozinka : "";
  if (novaLozinka.length < MIN_DUZINA_LOZINKE) {
    return { ok: false, poruka: `Nova lozinka mora imati najmanje ${MIN_DUZINA_LOZINKE} znakova.` };
  }
  if (Buffer.byteLength(novaLozinka, "utf8") > 72) {
    return { ok: false, poruka: "Nova lozinka je predugačka (najviše 72 bajta)." };
  }
  if (t.potvrdaLozinke !== undefined && t.potvrdaLozinke !== novaLozinka) {
    return { ok: false, poruka: "Nove lozinke se ne poklapaju." };
  }
  if (novaLozinka === staraLozinka) return { ok: false, poruka: "Nova lozinka mora biti drugačija od trenutne." };
  return { ok: true, podaci: { staraLozinka, novaLozinka } };
}

// ---------- Izmene ----------

export class GreskaNaloga extends Error {
  constructor(
    public code: "POGRESNA_LOZINKA" | "EMAIL_ZAUZET" | "NOT_FOUND",
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function proveriLozinku(korisnikId: string, lozinka: string) {
  const [k] = await db.select({ hes: korisnik.lozinkaHes }).from(korisnik).where(eq(korisnik.id, korisnikId)).limit(1);
  if (!k) throw new GreskaNaloga("NOT_FOUND", "Nalog nije pronađen.", 404);
  if (!(await bcrypt.compare(lozinka, k.hes))) {
    throw new GreskaNaloga("POGRESNA_LOZINKA", "Trenutna lozinka nije tačna.", 400);
  }
}

// Ime i email su i u tokenu, pa se kolačić posle izmene potpisuje ponovo.
async function osveziKolacic(k: { id: string; email: string; ime: string; uloga: "ADMIN" | "MENADZER" | "KUPAC" }) {
  (await cookies()).set(AUTH_COOKIE, signAuthToken({ id: k.id, email: k.email, ime: k.ime, uloga: k.uloga }), cookieOpts());
}

function jeDupliEmail(g: unknown) {
  const e = g as { code?: string; cause?: { code?: string } } | null;
  return e?.code === "23505" || e?.cause?.code === "23505";
}

// Promena emaila traži trenutnu lozinku, da neko ko je seo za tuđ otključan računar ne preuzme nalog.
export async function izmeniPodatke(trenutni: { id: string; email: string }, podaci: PodaciNaloga) {
  const menjaEmail = podaci.email !== trenutni.email;
  if (menjaEmail) {
    if (!podaci.lozinka) throw new GreskaNaloga("POGRESNA_LOZINKA", "Za promenu emaila upišite trenutnu lozinku.", 400);
    await proveriLozinku(trenutni.id, podaci.lozinka);
    const [zauzet] = await db
      .select({ id: korisnik.id })
      .from(korisnik)
      .where(and(eq(korisnik.email, podaci.email), ne(korisnik.id, trenutni.id)))
      .limit(1);
    if (zauzet) throw new GreskaNaloga("EMAIL_ZAUZET", "Nalog sa ovim emailom već postoji.", 409);
  }
  try {
    const [k] = await db
      .update(korisnik)
      .set({ ime: podaci.ime, prezime: podaci.prezime, email: podaci.email })
      .where(eq(korisnik.id, trenutni.id))
      .returning(javnaPoljaKorisnika);
    if (!k) throw new GreskaNaloga("NOT_FOUND", "Nalog nije pronađen.", 404);
    await osveziKolacic(k);
    return k;
  } catch (g) {
    if (jeDupliEmail(g)) throw new GreskaNaloga("EMAIL_ZAUZET", "Nalog sa ovim emailom već postoji.", 409);
    throw g;
  }
}

export async function promeniLozinku(korisnikId: string, podaci: PromenaLozinke) {
  await proveriLozinku(korisnikId, podaci.staraLozinka);
  const lozinkaHes = await bcrypt.hash(podaci.novaLozinka, BCRYPT_RUNDE);
  const [k] = await db.update(korisnik).set({ lozinkaHes }).where(eq(korisnik.id, korisnikId)).returning(javnaPoljaKorisnika);
  if (!k) throw new GreskaNaloga("NOT_FOUND", "Nalog nije pronađen.", 404);
  await osveziKolacic(k);
}

// ---------- Kuponi ----------

export type StanjeKupona = "VAZI" | "ISKORISCEN" | "ISTEKAO" | "ISKLJUCEN";

// Lični kuponi korisnika (npr. nagrada za lojalnost), najnoviji prvo.
export async function mojiKuponi(korisnikId: string) {
  const lista = await db
    .select({
      id: kupon.id,
      kod: kupon.kod,
      opis: kupon.opis,
      tip: kupon.tip,
      vrednost: kupon.vrednost,
      minIznosPorudzbine: kupon.minIznosPorudzbine,
      vaziDo: kupon.vaziDo,
      maxKoriscenja: kupon.maxKoriscenja,
      brojKoriscenja: kupon.brojKoriscenja,
      aktivan: kupon.aktivan,
      datumKreiranja: kupon.datumKreiranja,
    })
    .from(kupon)
    .where(eq(kupon.korisnikId, korisnikId))
    .orderBy(desc(kupon.datumKreiranja))
    .limit(50);
  const sada = new Date();
  return lista.map((k) => {
    const stanje: StanjeKupona = !k.aktivan
      ? "ISKLJUCEN"
      : k.maxKoriscenja !== null && k.brojKoriscenja >= k.maxKoriscenja
        ? "ISKORISCEN"
        : k.vaziDo && k.vaziDo < sada
          ? "ISTEKAO"
          : "VAZI";
    return { ...k, stanje };
  });
}

// ---------- Pregled ----------

export async function pregledNaloga(korisnikId: string) {
  const [poslednja, [{ brojPorudzbina }], kuponi, [{ naListi }]] = await Promise.all([
    db
      .select({ id: porudzbina.id, broj: porudzbina.broj, status: porudzbina.status, ukupno: porudzbina.ukupno, datum: porudzbina.datumKreiranja })
      .from(porudzbina)
      .where(eq(porudzbina.korisnikId, korisnikId))
      .orderBy(desc(porudzbina.datumKreiranja))
      .limit(1),
    db.select({ brojPorudzbina: count() }).from(porudzbina).where(eq(porudzbina.korisnikId, korisnikId)),
    mojiKuponi(korisnikId),
    db.select({ naListi: count() }).from(stavkaListeZelja).where(eq(stavkaListeZelja.korisnikId, korisnikId)),
  ]);
  return {
    poslednja: poslednja[0] ?? null,
    brojPorudzbina,
    kuponiKojiVaze: kuponi.filter((k) => k.stanje === "VAZI"),
    naListi,
  };
}

export const datumSr = (d: Date) =>
  new Intl.DateTimeFormat("sr-Latn-RS", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Belgrade" }).format(d);
