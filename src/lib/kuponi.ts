// Kuponi i popusti (zadatak 23): provera kupona i računanje popusta. Sve se računa na serveru.
import { randomBytes } from "node:crypto";
import { and, eq, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { iskoriscenjeKupona, kupon, type Kupon } from "@/db/schema";

// Može da radi i sa običnom vezom i unutar transakcije.
type Izvrsilac = Pick<typeof db, "select" | "insert" | "update">;

export type KodGreskeKupona =
  | "KUPON_NE_POSTOJI"
  | "KUPON_LICNI"
  | "KUPON_NIJE_POCEO"
  | "KUPON_ISTEKAO"
  | "KUPON_ISKORISCEN"
  | "MIN_IZNOS";

export class GreskaKupona extends Error {
  constructor(
    public code: KodGreskeKupona,
    message: string,
  ) {
    super(message);
  }
}

export type PrimenjenKupon = {
  kupon: Kupon;
  popust: number; // umanjenje cene proizvoda u dinarima
  dostava: number; // dostava posle kupona (0 kod BESPLATNA_DOSTAVA)
};

const formatRsd = (n: number) => `${new Intl.NumberFormat("sr-Latn-RS").format(n)} RSD`;

export function normalizujKod(kod: string) {
  return kod.trim().toUpperCase();
}

export const KOD_KUPONA = /^[A-Z0-9_-]{3,40}$/;

// Popust za dati međuzbir, bez provere uslova.
export function izracunajPopust(k: Pick<Kupon, "tip" | "vrednost">, medjuzbir: number, dostava: number) {
  switch (k.tip) {
    case "PROCENAT":
      return { popust: Math.min(medjuzbir, Math.round((medjuzbir * k.vrednost) / 100)), dostava };
    case "IZNOS":
      return { popust: Math.min(medjuzbir, k.vrednost), dostava };
    case "BESPLATNA_DOSTAVA":
      return { popust: 0, dostava: 0 };
  }
}

// Kratak opis za kupca, npr. „10% popusta“.
export function opisPopusta(k: Pick<Kupon, "tip" | "vrednost">) {
  if (k.tip === "PROCENAT") return `${k.vrednost}% popusta`;
  if (k.tip === "IZNOS") return `${formatRsd(k.vrednost)} popusta`;
  return "Besplatna dostava";
}

type UlazProvere = {
  kod: string;
  medjuzbir: number;
  dostava: number;
  korisnikId: string | null;
  email: string | null; // gost ga možda još nije upisao; konačna provera je pri porudžbini
  zakljucaj?: boolean; // u transakciji porudžbine: zaključava red kupona (FOR UPDATE)
};

// Proverava kupon i vraća popust, ili baca GreskaKupona sa porukom za kupca.
export async function proveriKupon(ulaz: UlazProvere, izv: Izvrsilac = db): Promise<PrimenjenKupon> {
  const kod = normalizujKod(ulaz.kod);
  if (!KOD_KUPONA.test(kod)) throw new GreskaKupona("KUPON_NE_POSTOJI", "Kupon sa tim kodom ne postoji.");

  const upit = izv.select().from(kupon).where(eq(kupon.kod, kod)).limit(1);
  const [k] = ulaz.zakljucaj ? await upit.for("update") : await upit;
  if (!k || !k.aktivan) throw new GreskaKupona("KUPON_NE_POSTOJI", "Kupon sa tim kodom ne postoji.");

  if (k.korisnikId && k.korisnikId !== ulaz.korisnikId) {
    throw new GreskaKupona(
      "KUPON_LICNI",
      ulaz.korisnikId
        ? "Ovo je lični kupon drugog korisnika."
        : "Ovo je lični kupon. Prijavite se na nalog kome je dodeljen.",
    );
  }

  const sada = new Date();
  if (k.vaziOd && k.vaziOd > sada) throw new GreskaKupona("KUPON_NIJE_POCEO", "Kupon još ne važi.");
  if (k.vaziDo && k.vaziDo < sada) throw new GreskaKupona("KUPON_ISTEKAO", "Kupon je istekao.");
  if (k.maxKoriscenja !== null && k.brojKoriscenja >= k.maxKoriscenja) {
    throw new GreskaKupona("KUPON_ISKORISCEN", "Kupon je već iskorišćen.");
  }

  if (k.maxPoKorisniku !== null && (ulaz.korisnikId || ulaz.email)) {
    const ko = [
      ulaz.korisnikId ? eq(iskoriscenjeKupona.korisnikId, ulaz.korisnikId) : undefined,
      ulaz.email ? sql`lower(${iskoriscenjeKupona.email}) = ${ulaz.email.toLowerCase()}` : undefined,
    ].filter(Boolean);
    const [{ broj }] = await izv
      .select({ broj: sql<number>`count(*)::int` })
      .from(iskoriscenjeKupona)
      .where(and(eq(iskoriscenjeKupona.kuponId, k.id), or(...ko)));
    if (broj >= k.maxPoKorisniku) {
      throw new GreskaKupona("KUPON_ISKORISCEN", "Već ste iskoristili ovaj kupon.");
    }
  }

  if (ulaz.medjuzbir < k.minIznosPorudzbine) {
    throw new GreskaKupona(
      "MIN_IZNOS",
      `Kupon važi za porudžbine od najmanje ${formatRsd(k.minIznosPorudzbine)}. Dodajte još ${formatRsd(k.minIznosPorudzbine - ulaz.medjuzbir)}.`,
    );
  }

  return { kupon: k, ...izracunajPopust(k, ulaz.medjuzbir, ulaz.dostava) };
}

// Beleži iskorišćenje. Poziva se u transakciji porudžbine, posle proveriKupon(..., zakljucaj: true).
export async function zabeleziIskoriscenje(
  izv: Izvrsilac,
  podaci: { kuponId: string; porudzbinaId: string; korisnikId: string | null; email: string },
) {
  await izv.insert(iskoriscenjeKupona).values(podaci);
  await izv
    .update(kupon)
    .set({ brojKoriscenja: sql`${kupon.brojKoriscenja} + 1` })
    .where(eq(kupon.id, podaci.kuponId));
}

// ---------- Program lojalnosti ----------

export const NAGRADA_PROCENAT = 10;
export const NAGRADA_TRAJE_DANA = 60;

// Posle kupovine prijavljeni kupac dobija lični kupon za sledeću kupovinu.
export async function dodeliNagradniKupon(izv: Izvrsilac, korisnikId: string, porudzbinaId: string) {
  const vaziDo = new Date(Date.now() + NAGRADA_TRAJE_DANA * 24 * 60 * 60 * 1000);
  for (let pokusaj = 0; pokusaj < 5; pokusaj++) {
    const kod = `HVALA-${randomBytes(4).toString("hex").toUpperCase()}`;
    const [nov] = await izv
      .insert(kupon)
      .values({
        kod,
        opis: `Hvala na kupovini! ${NAGRADA_PROCENAT}% popusta na sledeću porudžbinu.`,
        tip: "PROCENAT",
        vrednost: NAGRADA_PROCENAT,
        vaziDo,
        maxKoriscenja: 1,
        maxPoKorisniku: 1,
        korisnikId,
        izPorudzbineId: porudzbinaId,
      })
      .onConflictDoNothing({ target: kupon.kod })
      .returning();
    if (nov) return nov;
  }
  throw new Error("Nije uspelo pravljenje nagradnog kupona.");
}

// Nagradni kupon dodeljen posle date porudžbine (za stranicu potvrde).
export async function nagradniKuponPorudzbine(porudzbinaId: string) {
  const [k] = await db.select().from(kupon).where(eq(kupon.izPorudzbineId, porudzbinaId)).limit(1);
  return k ?? null;
}
