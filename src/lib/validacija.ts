// Mali pomoćnici za proveru unosa u API rutama (bez dodatnih paketa).

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RezultatProvere<T> =
  | { ok: true; podaci: T }
  | { ok: false; poruka: string };

// Vraća trimovan string ili null ako polje nije string / je prazno.
export function tekst(vrednost: unknown): string | null {
  if (typeof vrednost !== "string") return null;
  const t = vrednost.trim();
  return t.length > 0 ? t : null;
}

export function jeIspravanEmail(email: string) {
  return email.length <= 255 && EMAIL_REGEX.test(email);
}

export type PodaciPrijave = { email: string; lozinka: string };

export function proveriPrijavu(telo: unknown): RezultatProvere<PodaciPrijave> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const t = telo as Record<string, unknown>;
  const email = tekst(t.email)?.toLowerCase();
  if (!email) return { ok: false, poruka: "Email je obavezan." };
  const lozinka = typeof t.lozinka === "string" ? t.lozinka : "";
  if (!lozinka) return { ok: false, poruka: "Lozinka je obavezna." };
  return { ok: true, podaci: { email, lozinka } };
}

export type PodaciRegistracije = {
  ime: string;
  prezime: string;
  email: string;
  lozinka: string;
};

export const MIN_DUZINA_LOZINKE = 8;

export function proveriRegistraciju(telo: unknown): RezultatProvere<PodaciRegistracije> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const t = telo as Record<string, unknown>;

  const ime = tekst(t.ime);
  if (!ime) return { ok: false, poruka: "Ime je obavezno." };
  if (ime.length > 100) return { ok: false, poruka: "Ime može imati najviše 100 znakova." };

  const prezime = tekst(t.prezime);
  if (!prezime) return { ok: false, poruka: "Prezime je obavezno." };
  if (prezime.length > 100) {
    return { ok: false, poruka: "Prezime može imati najviše 100 znakova." };
  }

  const emailUnos = tekst(t.email);
  if (!emailUnos) return { ok: false, poruka: "Email je obavezan." };
  const email = emailUnos.toLowerCase();
  if (!jeIspravanEmail(email)) return { ok: false, poruka: "Email nije u ispravnom formatu." };

  // Lozinka se ne trimuje: razmaci mogu biti deo lozinke.
  const lozinka = typeof t.lozinka === "string" ? t.lozinka : "";
  if (!lozinka) return { ok: false, poruka: "Lozinka je obavezna." };
  if (lozinka.length < MIN_DUZINA_LOZINKE) {
    return {
      ok: false,
      poruka: `Lozinka mora imati najmanje ${MIN_DUZINA_LOZINKE} znakova.`,
    };
  }
  // bcrypt koristi samo prvih 72 bajta lozinke.
  if (Buffer.byteLength(lozinka, "utf8") > 72) {
    return { ok: false, poruka: "Lozinka je predugačka (najviše 72 bajta)." };
  }

  if (t.potvrdaLozinke !== undefined && t.potvrdaLozinke !== lozinka) {
    return { ok: false, poruka: "Lozinke se ne poklapaju." };
  }

  return { ok: true, podaci: { ime, prezime, email, lozinka } };
}

// ---------- Porudžbina (zadatak 21) ----------

export const METODE_PLACANJA = ["POUZECEM", "KARTICA", "UPLATNICA"] as const;
export type MetodPlacanjaUnos = (typeof METODE_PLACANJA)[number];

export const MAKS_STAVKI_PORUDZBINE = 20;
export const MAKS_KOLICINA_STAVKE = 10;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TELEFON_REGEX = /^\+?[0-9 /-]{6,20}$/;
const POSTANSKI_REGEX = /^[0-9]{5}$/;

export type PodaciKupca = {
  email: string | null; // null: prijavljen korisnik bez email-a u telu (uzima se iz naloga)
  ime: string;
  prezime: string;
  telefon: string;
  adresa: string;
  grad: string;
  postanskiBroj: string;
  napomena: string | null;
};

export type PodaciPorudzbine = {
  kupac: PodaciKupca;
  metodPlacanja: MetodPlacanjaUnos;
  stavke: { varijantaId: string; kolicina: number }[];
  kuponKod: string | null; // proverava se na serveru u src/lib/kuponi.ts
};

function obavezanTekst(v: unknown, naziv: string, maks: number): RezultatProvere<string> {
  const t = tekst(v);
  if (!t) return { ok: false, poruka: `${naziv} je obavezno polje.` };
  if (t.length > maks) return { ok: false, poruka: `${naziv} može imati najviše ${maks} znakova.` };
  return { ok: true, podaci: t };
}

// Cene se ovde ne primaju: server ih uvek čita iz baze.
export function proveriPorudzbinu(telo: unknown): RezultatProvere<PodaciPorudzbine> {
  if (typeof telo !== "object" || telo === null || Array.isArray(telo)) {
    return { ok: false, poruka: "Telo zahteva mora biti JSON objekat." };
  }
  const t = telo as Record<string, unknown>;
  const k = t.kupac;
  if (typeof k !== "object" || k === null || Array.isArray(k)) {
    return { ok: false, poruka: "Podaci o kupcu su obavezni." };
  }
  const kp = k as Record<string, unknown>;

  let email: string | null = null;
  if (kp.email !== undefined && kp.email !== null && kp.email !== "") {
    email = tekst(kp.email)?.toLowerCase() ?? null;
    if (!email || !jeIspravanEmail(email)) return { ok: false, poruka: "Email nije ispravan." };
  }

  const polja: [keyof Omit<PodaciKupca, "email" | "napomena">, string, number][] = [
    ["ime", "Ime", 100],
    ["prezime", "Prezime", 100],
    ["telefon", "Telefon", 30],
    ["adresa", "Adresa", 200],
    ["grad", "Grad", 100],
    ["postanskiBroj", "Poštanski broj", 10],
  ];
  const kupac = { email, napomena: null } as PodaciKupca;
  for (const [kljuc, naziv, maks] of polja) {
    const r = obavezanTekst(kp[kljuc], naziv, maks);
    if (!r.ok) return r;
    kupac[kljuc] = r.podaci;
  }
  if (!TELEFON_REGEX.test(kupac.telefon)) return { ok: false, poruka: "Telefon nije ispravan." };
  if (!POSTANSKI_REGEX.test(kupac.postanskiBroj)) {
    return { ok: false, poruka: "Poštanski broj mora imati 5 cifara." };
  }
  if (kp.napomena !== undefined && kp.napomena !== null && kp.napomena !== "") {
    if (typeof kp.napomena !== "string") return { ok: false, poruka: "Napomena mora biti tekst." };
    const n = kp.napomena.trim();
    if (n.length > 500) return { ok: false, poruka: "Napomena može imati najviše 500 znakova." };
    kupac.napomena = n || null;
  }

  const metod = t.metodPlacanja;
  if (typeof metod !== "string" || !(METODE_PLACANJA as readonly string[]).includes(metod)) {
    return { ok: false, poruka: "Izaberite način plaćanja: pouzećem, karticom ili uplatnicom." };
  }

  if (!Array.isArray(t.stavke) || t.stavke.length === 0) {
    return { ok: false, poruka: "Porudžbina mora imati bar jednu stavku." };
  }
  // Ista varijanta navedena više puta se spaja u jednu stavku.
  const spojeno = new Map<string, number>();
  for (const s of t.stavke) {
    const { varijantaId, kolicina } = (s ?? {}) as Record<string, unknown>;
    if (typeof varijantaId !== "string" || !UUID_REGEX.test(varijantaId)) {
      return { ok: false, poruka: "Neispravan ID varijante." };
    }
    if (typeof kolicina !== "number" || !Number.isInteger(kolicina) || kolicina < 1) {
      return { ok: false, poruka: "Količina mora biti ceo broj veći od 0." };
    }
    const id = varijantaId.toLowerCase();
    spojeno.set(id, (spojeno.get(id) ?? 0) + kolicina);
  }
  if (spojeno.size > MAKS_STAVKI_PORUDZBINE) {
    return { ok: false, poruka: `Porudžbina može imati najviše ${MAKS_STAVKI_PORUDZBINE} različitih stavki.` };
  }
  const stavke = [...spojeno].map(([varijantaId, kolicina]) => ({ varijantaId, kolicina }));
  if (stavke.some((s) => s.kolicina > MAKS_KOLICINA_STAVKE)) {
    return { ok: false, poruka: `Najviše ${MAKS_KOLICINA_STAVKE} komada jedne stavke po porudžbini.` };
  }

  let kuponKod: string | null = null;
  if (t.kuponKod !== undefined && t.kuponKod !== null && t.kuponKod !== "") {
    if (typeof t.kuponKod !== "string" || t.kuponKod.trim().length > 40) {
      return { ok: false, poruka: "Kod kupona nije ispravan." };
    }
    kuponKod = t.kuponKod.trim().toUpperCase() || null;
  }

  return { ok: true, podaci: { kupac, metodPlacanja: metod as MetodPlacanjaUnos, stavke, kuponKod } };
}
