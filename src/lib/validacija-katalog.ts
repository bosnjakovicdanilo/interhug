// Provera unosa za admin upravljanje katalogom (zadatak 20).
// Iste funkcije koriste API rute (server) i forme u admin panelu (pravljenje sluga, SKU-a).
import { velicinaEnum, type BojaProizvoda, type Velicina } from "@/db/schema/katalog";
import { napraviSlug } from "@/lib/slug";
import { tekst, type RezultatProvere } from "@/lib/validacija";

export { napraviSku, napraviSlug } from "@/lib/slug";

export const SVE_VELICINE = velicinaEnum.enumValues;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-f]{6}$/i;

export function jeUuid(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

function objekat(telo: unknown): Record<string, unknown> | null {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) return null;
  return telo as Record<string, unknown>;
}

const NIJE_OBJEKAT: RezultatProvere<never> = { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };

// ---------- Proizvod ----------

export type PodaciProizvoda = {
  naziv: string;
  slug: string;
  sifra: string;
  kratakOpis: string;
  opis: string;
  cena: number;
  kategorijaId: string;
  kolekcija: string | null;
  materijal: string | null;
  slike: string[];
  boje: BojaProizvoda[];
  istaknut: boolean;
  aktivan: boolean;
};

function obavezanTekst(t: Record<string, unknown>, polje: string, naziv: string, maks: number) {
  const v = tekst(t[polje]);
  if (!v) return { greska: `${naziv} je obavezan.` };
  if (v.length > maks) return { greska: `${naziv} može imati najviše ${maks} znakova.` };
  return { vrednost: v };
}

function opcioniTekst(t: Record<string, unknown>, polje: string, naziv: string, maks: number) {
  if (t[polje] === null || t[polje] === undefined) return { vrednost: null };
  if (typeof t[polje] !== "string") return { greska: `${naziv} mora biti tekst.` };
  const v = tekst(t[polje]);
  if (v && v.length > maks) return { greska: `${naziv} može imati najviše ${maks} znakova.` };
  return { vrednost: v };
}

export function proveriProizvod(telo: unknown): RezultatProvere<PodaciProizvoda> {
  const t = objekat(telo);
  if (!t) return NIJE_OBJEKAT;

  const naziv = obavezanTekst(t, "naziv", "Naziv", 150);
  if (naziv.greska) return { ok: false, poruka: naziv.greska };

  const sifra = obavezanTekst(t, "sifra", "Šifra", 20);
  if (sifra.greska) return { ok: false, poruka: sifra.greska };

  // Slug može da se izostavi: pravi se iz naziva.
  const slugUnos = tekst(t.slug);
  const slug = slugUnos ? slugUnos.toLowerCase() : napraviSlug(naziv.vrednost!);
  if (!slug || !SLUG.test(slug) || slug.length > 160) {
    return { ok: false, poruka: "Slug sme da ima samo mala slova bez kvačica, brojeve i crtice (npr. tee-04-zagrljaj)." };
  }

  const kratakOpis = obavezanTekst(t, "kratakOpis", "Kratak opis", 300);
  if (kratakOpis.greska) return { ok: false, poruka: kratakOpis.greska };

  const opis = obavezanTekst(t, "opis", "Opis", 5000);
  if (opis.greska) return { ok: false, poruka: opis.greska };

  const cena = typeof t.cena === "string" ? Number(t.cena) : t.cena;
  if (typeof cena !== "number" || !Number.isInteger(cena) || cena <= 0 || cena > 1_000_000) {
    return { ok: false, poruka: "Cena mora biti ceo broj u dinarima, veći od 0." };
  }

  if (!jeUuid(t.kategorijaId)) return { ok: false, poruka: "Izaberi kategoriju." };

  const kolekcija = opcioniTekst(t, "kolekcija", "Kolekcija", 100);
  if (kolekcija.greska) return { ok: false, poruka: kolekcija.greska };
  const materijal = opcioniTekst(t, "materijal", "Materijal", 200);
  if (materijal.greska) return { ok: false, poruka: materijal.greska };

  const slike = t.slike ?? [];
  if (
    !Array.isArray(slike) ||
    slike.length > 10 ||
    !slike.every((s) => typeof s === "string" && s.startsWith("/") && !s.startsWith("//") && s.length <= 300)
  ) {
    return { ok: false, poruka: "Slike moraju biti lista putanja koje počinju sa / (najviše 10)." };
  }

  const boje = t.boje ?? [];
  if (!Array.isArray(boje) || boje.length > 12) {
    return { ok: false, poruka: "Boje moraju biti lista (najviše 12)." };
  }
  const ocisceneBoje: BojaProizvoda[] = [];
  for (const b of boje) {
    const bo = objekat(b);
    const nazivBoje = bo ? tekst(bo.naziv) : null;
    const hex = bo && typeof bo.hex === "string" ? bo.hex.trim() : "";
    if (!nazivBoje || nazivBoje.length > 50) return { ok: false, poruka: "Svaka boja mora da ima naziv (do 50 znakova)." };
    if (!HEX.test(hex)) return { ok: false, poruka: `Boja „${nazivBoje}“ nema ispravan hex kod (npr. #7F1416).` };
    if (ocisceneBoje.some((x) => x.naziv.toLowerCase() === nazivBoje.toLowerCase())) {
      return { ok: false, poruka: `Boja „${nazivBoje}“ je navedena dva puta.` };
    }
    ocisceneBoje.push({ naziv: nazivBoje, hex: hex.toUpperCase() });
  }
  if (ocisceneBoje.length === 0) return { ok: false, poruka: "Proizvod mora da ima bar jednu boju." };

  return {
    ok: true,
    podaci: {
      naziv: naziv.vrednost!,
      slug,
      sifra: sifra.vrednost!.toUpperCase(),
      kratakOpis: kratakOpis.vrednost!,
      opis: opis.vrednost!,
      cena,
      kategorijaId: t.kategorijaId,
      kolekcija: kolekcija.vrednost ?? null,
      materijal: materijal.vrednost ?? null,
      slike: slike as string[],
      boje: ocisceneBoje,
      istaknut: t.istaknut === true,
      aktivan: t.aktivan !== false,
    },
  };
}

// ---------- Varijanta ----------

export type PodaciVarijante = { velicina: Velicina; boja: string; zaliha: number };

function proveriZalihu(v: unknown): RezultatProvere<number> {
  const z = typeof v === "string" ? Number(v) : v;
  if (typeof z !== "number" || !Number.isInteger(z) || z < 0 || z > 100_000) {
    return { ok: false, poruka: "Zaliha mora biti ceo broj, 0 ili više." };
  }
  return { ok: true, podaci: z };
}

export function proveriNovuVarijantu(telo: unknown): RezultatProvere<PodaciVarijante> {
  const t = objekat(telo);
  if (!t) return NIJE_OBJEKAT;
  const velicina = typeof t.velicina === "string" ? t.velicina.trim().toUpperCase() : "";
  if (!(SVE_VELICINE as readonly string[]).includes(velicina)) {
    return { ok: false, poruka: `Izaberi veličinu: ${SVE_VELICINE.join(", ")}.` };
  }
  const boja = tekst(t.boja);
  if (!boja || boja.length > 50) return { ok: false, poruka: "Izaberi boju." };
  const zaliha = proveriZalihu(t.zaliha ?? 0);
  if (!zaliha.ok) return zaliha;
  return { ok: true, podaci: { velicina: velicina as Velicina, boja, zaliha: zaliha.podaci } };
}

export function proveriIzmenuZalihe(telo: unknown): RezultatProvere<{ zaliha: number }> {
  const t = objekat(telo);
  if (!t) return NIJE_OBJEKAT;
  const zaliha = proveriZalihu(t.zaliha);
  if (!zaliha.ok) return zaliha;
  return { ok: true, podaci: { zaliha: zaliha.podaci } };
}

// ---------- Povezani proizvodi ----------

export type PodaciVeza = { upsell: string[]; crossSell: string[] };

export function proveriVeze(telo: unknown): RezultatProvere<PodaciVeza> {
  const t = objekat(telo);
  if (!t) return NIJE_OBJEKAT;
  const upsell = t.upsell ?? [];
  const crossSell = t.crossSell ?? [];
  if (!Array.isArray(upsell) || !Array.isArray(crossSell) || ![...upsell, ...crossSell].every(jeUuid)) {
    return { ok: false, poruka: "Povezani proizvodi moraju biti liste ID-jeva proizvoda." };
  }
  if (upsell.length > 8 || crossSell.length > 8) {
    return { ok: false, poruka: "Najviše 8 povezanih proizvoda po vrsti." };
  }
  return { ok: true, podaci: { upsell: [...new Set(upsell)], crossSell: [...new Set(crossSell)] } };
}
