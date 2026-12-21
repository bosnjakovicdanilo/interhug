// Porudžbine (zadatak 21): kreiranje i čitanje. Rute u app/api/orders samo pozivaju ove funkcije.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  porudzbina,
  proizvod,
  stavkaPorudzbine,
  varijanta,
  type Porudzbina,
  type StavkaPorudzbine,
} from "@/db/schema";
import type { TrenutniKorisnik } from "@/lib/auth";
import type { PodaciPorudzbine } from "@/lib/validacija";

// Cena dostave u RSD. Dostavu plaća kupac; kupon (zadatak 23) može da je poništi.
export const CENA_DOSTAVE = 350;

export type ProblemStavke = {
  varijantaId: string;
  razlog: "NE_POSTOJI" | "NIJE_AKTIVAN" | "NEMA_DOVOLJNO";
  trazeno: number;
  naStanju: number;
};

// Baca se unutar transakcije da bi se sve poništilo.
export class NemaNaStanju extends Error {
  constructor(public problemi: ProblemStavke[]) {
    super("Neki proizvodi nisu dostupni u traženoj količini.");
  }
}

export type KreiranaPorudzbina = {
  id: string;
  broj: string;
  ukupno: number;
  status: Porudzbina["status"];
  metodPlacanja: Porudzbina["metodPlacanja"];
  // Samo za gosta: tajni token za pregled potvrde (GET /api/orders/[id]?token=...).
  // U bazi se čuva samo njegov heš, pa se ne može ponovo dobiti.
  tokenGosta?: string;
};

const hesTokena = (token: string) => createHash("sha256").update(token).digest("hex");

export async function kreirajPorudzbinu(
  podaci: PodaciPorudzbine,
  korisnik: TrenutniKorisnik | null,
): Promise<KreiranaPorudzbina> {
  const email = podaci.kupac.email ?? korisnik?.email;
  if (!email) throw new Error("Email kupca nedostaje."); // validacija ovo sprečava za gosta

  const tokenGosta = korisnik ? undefined : randomBytes(24).toString("base64url");
  const ids = podaci.stavke.map((s) => s.varijantaId);

  return db.transaction(async (tx) => {
    // Zaključavamo redove varijanti (FOR UPDATE) da dve istovremene porudžbine
    // ne prodaju isti poslednji komad. Redosled po id-u sprečava deadlock.
    const redovi = await tx
      .select({
        id: varijanta.id,
        zaliha: varijanta.zaliha,
        velicina: varijanta.velicina,
        boja: varijanta.boja,
        sku: varijanta.sku,
        proizvodId: proizvod.id,
        slug: proizvod.slug,
        naziv: proizvod.naziv,
        sifra: proizvod.sifra,
        cena: proizvod.cena,
        slike: proizvod.slike,
        aktivan: proizvod.aktivan,
      })
      .from(varijanta)
      .innerJoin(proizvod, eq(varijanta.proizvodId, proizvod.id))
      .where(inArray(varijanta.id, ids))
      .orderBy(asc(varijanta.id))
      .for("update", { of: varijanta });
    const poId = new Map(redovi.map((r) => [r.id, r]));

    const problemi: ProblemStavke[] = [];
    for (const s of podaci.stavke) {
      const r = poId.get(s.varijantaId);
      if (!r) problemi.push({ varijantaId: s.varijantaId, razlog: "NE_POSTOJI", trazeno: s.kolicina, naStanju: 0 });
      else if (!r.aktivan)
        problemi.push({ varijantaId: s.varijantaId, razlog: "NIJE_AKTIVAN", trazeno: s.kolicina, naStanju: 0 });
      else if (r.zaliha < s.kolicina)
        problemi.push({ varijantaId: s.varijantaId, razlog: "NEMA_DOVOLJNO", trazeno: s.kolicina, naStanju: r.zaliha });
    }
    if (problemi.length) throw new NemaNaStanju(problemi);

    // Cene uvek iz baze, nikad od klijenta.
    const stavke = podaci.stavke.map((s) => {
      const r = poId.get(s.varijantaId)!;
      return {
        varijantaId: r.id,
        proizvodId: r.proizvodId,
        proizvodSlug: r.slug,
        naziv: r.naziv,
        sifra: r.sifra,
        sku: r.sku,
        velicina: r.velicina,
        boja: r.boja,
        slika: r.slike[0] ?? null,
        cenaPoKomadu: r.cena,
        kolicina: s.kolicina,
        ukupno: r.cena * s.kolicina,
      };
    });
    const medjuzbir = stavke.reduce((zbir, s) => zbir + s.ukupno, 0);
    const popust = 0; // kuponi dolaze u zadatku 23
    const dostava = CENA_DOSTAVE;
    const ukupno = Math.max(0, medjuzbir - popust) + dostava;

    const [nova] = await tx
      .insert(porudzbina)
      .values({
        korisnikId: korisnik?.id ?? null,
        tokenGostaHes: tokenGosta ? hesTokena(tokenGosta) : null,
        email,
        ime: podaci.kupac.ime,
        prezime: podaci.kupac.prezime,
        telefon: podaci.kupac.telefon,
        adresa: podaci.kupac.adresa,
        grad: podaci.kupac.grad,
        postanskiBroj: podaci.kupac.postanskiBroj,
        napomena: podaci.kupac.napomena,
        metodPlacanja: podaci.metodPlacanja,
        medjuzbir,
        popust,
        dostava,
        ukupno,
      })
      .returning({
        id: porudzbina.id,
        broj: porudzbina.broj,
        ukupno: porudzbina.ukupno,
        status: porudzbina.status,
        metodPlacanja: porudzbina.metodPlacanja,
      });

    await tx.insert(stavkaPorudzbine).values(stavke.map((s) => ({ ...s, porudzbinaId: nova.id })));

    for (const s of stavke) {
      // Redovi su zaključani, pa je ovo bezbedno; CHECK zaliha >= 0 je dodatna zaštita.
      const r = poId.get(s.varijantaId)!;
      await tx
        .update(varijanta)
        .set({ zaliha: r.zaliha - s.kolicina })
        .where(eq(varijanta.id, s.varijantaId));
    }

    return tokenGosta ? { ...nova, tokenGosta } : nova;
  });
}

// ---------- Čitanje ----------

export type PorudzbinaSaStavkama = Omit<Porudzbina, "tokenGostaHes"> & {
  stavke: Omit<StavkaPorudzbine, "porudzbinaId">[];
};

function bezTokena(p: Porudzbina): Omit<Porudzbina, "tokenGostaHes"> {
  const kopija: Partial<Porudzbina> = { ...p };
  delete kopija.tokenGostaHes;
  return kopija as Omit<Porudzbina, "tokenGostaHes">;
}

async function dodajStavke(lista: Porudzbina[]): Promise<PorudzbinaSaStavkama[]> {
  if (!lista.length) return [];
  const sve = await db
    .select()
    .from(stavkaPorudzbine)
    .where(inArray(stavkaPorudzbine.porudzbinaId, lista.map((p) => p.id)))
    .orderBy(asc(stavkaPorudzbine.naziv));
  return lista.map((p) => ({
    ...bezTokena(p),
    stavke: sve
      .filter((s) => s.porudzbinaId === p.id)
      .map((s) => {
        const kopija: Partial<StavkaPorudzbine> = { ...s };
        delete kopija.porudzbinaId;
        return kopija as Omit<StavkaPorudzbine, "porudzbinaId">;
      }),
  }));
}

// Porudžbine prijavljenog korisnika, najnovije prve (za nalog, zadatak 26).
export async function porudzbineKorisnika(korisnikId: string) {
  const lista = await db
    .select()
    .from(porudzbina)
    .where(eq(porudzbina.korisnikId, korisnikId))
    .orderBy(desc(porudzbina.datumKreiranja));
  return dodajStavke(lista);
}

// Jedna porudžbina, samo ako je sme videti: vlasnik, ADMIN/MENADZER ili gost sa tačnim tokenom.
// U svim ostalim slučajevima vraća null (ruta odgovara 404, da se ne otkriva da postoji).
export async function porudzbinaZaPrikaz(
  id: string,
  korisnik: TrenutniKorisnik | null,
  tokenGosta: string | null,
): Promise<PorudzbinaSaStavkama | null> {
  const [p] = await db.select().from(porudzbina).where(eq(porudzbina.id, id)).limit(1);
  if (!p) return null;

  const jeOsoblje = korisnik?.uloga === "ADMIN" || korisnik?.uloga === "MENADZER";
  const jeVlasnik = !!korisnik && p.korisnikId === korisnik.id;
  const imaToken = !!tokenGosta && !!p.tokenGostaHes && isti(hesTokena(tokenGosta), p.tokenGostaHes);
  if (!jeOsoblje && !jeVlasnik && !imaToken) return null;

  const [sa] = await dodajStavke([p]);
  return sa;
}

function isti(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
