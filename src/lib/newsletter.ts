// Ponuda u formi za newsletter (zadatak 33). Fajl deli forma u browseru i API ruta.
import { jeIspravanEmail } from "@/lib/validacija";

export const GODINE = [
  { vrednost: "18-24", naziv: "18 do 24" },
  { vrednost: "25-30", naziv: "25 do 30" },
  { vrednost: "31+", naziv: "31 i više" },
] as const;

export const INTERESOVANJA = [
  { vrednost: "nove-kolekcije", naziv: "Nove kolekcije" },
  { vrednost: "popusti", naziv: "Popusti i kuponi" },
  { vrednost: "pokloni", naziv: "Ideje za poklon" },
] as const;

export type Godine = (typeof GODINE)[number]["vrednost"];
export type Interesovanje = (typeof INTERESOVANJA)[number]["vrednost"];
export type Prijava = { email: string; godine: Godine; interesovanja: Interesovanje[] };

export function proveriPrijavu(telo: unknown): { ok: true; podaci: Prijava } | { ok: false; poruka: string } {
  const t = (telo ?? {}) as Record<string, unknown>;

  const email = typeof t.email === "string" ? t.email.trim().toLowerCase() : "";
  if (!email) return { ok: false, poruka: "Upiši svoj email." };
  if (!jeIspravanEmail(email)) return { ok: false, poruka: "Email nije u ispravnom formatu." };

  const godine = GODINE.find((g) => g.vrednost === t.godine)?.vrednost;
  if (!godine) return { ok: false, poruka: "Izaberi koliko imaš godina." };

  const izabrana: unknown[] = Array.isArray(t.interesovanja) ? t.interesovanja : [];
  const interesovanja = INTERESOVANJA.map((i) => i.vrednost).filter((v) => izabrana.includes(v));
  return { ok: true, podaci: { email, godine, interesovanja } };
}
