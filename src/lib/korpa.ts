// Provera korpe (zadatak 19). Korpa živi u pregledaču (localStorage), a server samo kaže
// kakvo je trenutno stanje: cena, zaliha i da li se proizvod još prodaje.
// Porudžbina (zadatak 21) cene i zalihe ponovo proverava na serveru, ovo je samo za prikaz.
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { proizvod, varijanta, type Velicina } from "@/db/schema";
import type { RezultatProvere } from "@/lib/validacija";

// Najviše komada jedne stavke u korpi (i ne više od zalihe).
export const MAKS_KOLICINA = 10;
export const MAKS_STAVKI = 50;

export type StavkaZaProveru = { varijantaId: string; kolicina: number };

export type ProveraStavke = {
  varijantaId: string;
  dostupno: boolean; // varijanta postoji, proizvod je aktivan i ima bar 1 na stanju
  zaliha: number;
  maksKolicina: number; // min(zaliha, MAKS_KOLICINA)
  kolicina: number; // tražena količina, spuštena na maksKolicina
  // Sveži podaci za prikaz (null ako varijanta više ne postoji)
  cena: number | null;
  naziv: string | null;
  proizvodSlug: string | null;
  slika: string | null;
  velicina: Velicina | null;
  boja: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function proveriTeloKorpe(telo: unknown): RezultatProvere<StavkaZaProveru[]> {
  const stavke = (telo as { stavke?: unknown } | null)?.stavke;
  if (!Array.isArray(stavke)) return { ok: false, poruka: "Polje stavke mora biti lista." };
  if (stavke.length > MAKS_STAVKI) return { ok: false, poruka: `Korpa može imati najviše ${MAKS_STAVKI} stavki.` };

  const podaci: StavkaZaProveru[] = [];
  for (const s of stavke) {
    const { varijantaId, kolicina } = (s ?? {}) as Record<string, unknown>;
    if (typeof varijantaId !== "string" || !UUID.test(varijantaId)) {
      return { ok: false, poruka: "Neispravan ID varijante." };
    }
    if (typeof kolicina !== "number" || !Number.isInteger(kolicina) || kolicina < 1) {
      return { ok: false, poruka: "Količina mora biti ceo broj veći od 0." };
    }
    podaci.push({ varijantaId: varijantaId.toLowerCase(), kolicina });
  }
  return { ok: true, podaci };
}

export async function proveriKorpu(stavke: StavkaZaProveru[]): Promise<ProveraStavke[]> {
  const ids = [...new Set(stavke.map((s) => s.varijantaId))];
  const redovi = ids.length
    ? await db
        .select({
          id: varijanta.id,
          zaliha: varijanta.zaliha,
          velicina: varijanta.velicina,
          boja: varijanta.boja,
          cena: proizvod.cena,
          naziv: proizvod.naziv,
          slug: proizvod.slug,
          slike: proizvod.slike,
          aktivan: proizvod.aktivan,
        })
        .from(varijanta)
        .innerJoin(proizvod, eq(varijanta.proizvodId, proizvod.id))
        .where(inArray(varijanta.id, ids))
    : [];
  const poId = new Map(redovi.map((r) => [r.id, r]));

  return stavke.map((s) => {
    const r = poId.get(s.varijantaId);
    if (!r) {
      return {
        varijantaId: s.varijantaId,
        dostupno: false,
        zaliha: 0,
        maksKolicina: 0,
        kolicina: 0,
        cena: null,
        naziv: null,
        proizvodSlug: null,
        slika: null,
        velicina: null,
        boja: null,
      };
    }
    const zaliha = r.aktivan ? r.zaliha : 0;
    const maksKolicina = Math.min(zaliha, MAKS_KOLICINA);
    return {
      varijantaId: s.varijantaId,
      dostupno: maksKolicina > 0,
      zaliha,
      maksKolicina,
      kolicina: Math.min(s.kolicina, maksKolicina),
      cena: r.cena,
      naziv: r.naziv,
      proizvodSlug: r.slug,
      slika: r.slike[0] ?? null,
      velicina: r.velicina,
      boja: r.boja,
    };
  });
}
