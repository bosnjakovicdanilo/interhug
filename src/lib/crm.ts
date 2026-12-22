// MailerLite: pretplatnici i grupe za newsletter (zadatak 33). Koristi se samo na serveru.
// Ključ i id-jevi grupa su u .env, a grupe u nalogu pravi `npm run mailerlite:podesi`.
// Bez ključa prijava na newsletter je isključena, a ostatak sajta radi.
import type { Prijava } from "@/lib/newsletter";

const API = "https://connect.mailerlite.com/api";
const NAJDUZE_CEKANJE = 8000; // ms

// Ciljne grupe iz plana digitalnog poslovanja
export const GRUPE = {
  studenti: { naziv: "Studenti", env: "MAILERLITE_GRUPA_STUDENTI" },
  zaposleni: { naziv: "Mladi zaposleni", env: "MAILERLITE_GRUPA_ZAPOSLENI" },
  kupci: { naziv: "Postojeći kupci", env: "MAILERLITE_GRUPA_KUPCI" },
} as const;

export type Grupa = keyof typeof GRUPE;

export class GreskaCrm extends Error {
  constructor(
    readonly status: number,
    poruka: string,
  ) {
    super(poruka);
  }
}

export async function mailerlite<T>(metoda: "GET" | "POST", putanja: string, telo?: unknown): Promise<T> {
  const kljuc = process.env.MAILERLITE_API_KEY;
  if (!kljuc) throw new Error("MAILERLITE_API_KEY nije podešen.");

  const odgovor = await fetch(`${API}${putanja}`, {
    method: metoda,
    headers: { authorization: `Bearer ${kljuc}`, accept: "application/json", "content-type": "application/json" },
    body: telo === undefined ? undefined : JSON.stringify(telo),
    signal: AbortSignal.timeout(NAJDUZE_CEKANJE),
  });
  const podaci = await odgovor.json().catch(() => null);
  if (!odgovor.ok) throw new GreskaCrm(odgovor.status, podaci?.message ?? `MailerLite: ${odgovor.status}`);
  return podaci?.data as T;
}

// Id ostaje tekst: ima previše cifara da bi stao u običan broj.
function idGrupe(grupa: Grupa) {
  const id = process.env[GRUPE[grupa].env]?.trim() ?? "";
  return /^\d+$/.test(id) ? id : null;
}

export function crmJePodesen() {
  return !!process.env.MAILERLITE_API_KEY && (Object.keys(GRUPE) as Grupa[]).every((g) => idGrupe(g) !== null);
}

// Ko je već u bazi samo se dopuni. Ko se ranije odjavio ostaje odjavljen, jer MailerLite tada ignoriše status „active“.
function sacuvajKontakt(email: string, grupa: Grupa, polja: Record<string, string>) {
  return mailerlite("POST", "/subscribers", { email, fields: polja, groups: [idGrupe(grupa)], status: "active" });
}

export async function prijaviNaNewsletter({ email, godine, interesovanja }: Prijava) {
  await sacuvajKontakt(email, godine === "18-24" ? "studenti" : "zaposleni", {
    godine,
    interesovanja: interesovanja.join(", "),
  });
}

// Kupac koji je na plaćanju štiklirao da želi newsletter.
// Polja name i last_name postoje u svakom MailerLite nalogu.
export async function dodajKupca(kupac: { email: string; ime: string; prezime: string }) {
  await sacuvajKontakt(kupac.email, "kupci", { name: kupac.ime, last_name: kupac.prezime });
}
