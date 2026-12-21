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
