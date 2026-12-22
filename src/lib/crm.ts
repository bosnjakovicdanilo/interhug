// Brevo CRM: kontakti i liste za newsletter (zadatak 33). Koristi se samo na serveru.
// Ključ i id-jevi lista su u .env, a sve u Brevo nalogu pravi `npm run brevo:podesi`.
// Bez ključa prijava na newsletter je isključena, a ostatak sajta radi.
import type { Prijava } from "@/lib/newsletter";

const API = "https://api.brevo.com/v3";
const NAJDUZE_CEKANJE = 8000; // ms

// Ciljne grupe iz plana digitalnog poslovanja
export const LISTE = {
  studenti: { naziv: "Studenti", env: "BREVO_LISTA_STUDENTI" },
  zaposleni: { naziv: "Mladi zaposleni", env: "BREVO_LISTA_ZAPOSLENI" },
  kupci: { naziv: "Postojeći kupci", env: "BREVO_LISTA_KUPCI" },
} as const;

export type Grupa = keyof typeof LISTE;

export class GreskaCrm extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    poruka: string,
  ) {
    super(poruka);
  }
}

export async function brevo<T>(metoda: "GET" | "POST", putanja: string, telo?: unknown): Promise<T | null> {
  const kljuc = process.env.BREVO_API_KEY;
  if (!kljuc) throw new Error("BREVO_API_KEY nije podešen.");

  const odgovor = await fetch(`${API}${putanja}`, {
    method: metoda,
    headers: { "api-key": kljuc, accept: "application/json", "content-type": "application/json" },
    body: telo === undefined ? undefined : JSON.stringify(telo),
    signal: AbortSignal.timeout(NAJDUZE_CEKANJE),
  });
  // Kad ažurira postojeći kontakt, Brevo vraća prazan odgovor.
  const podaci = await odgovor.json().catch(() => null);
  if (!odgovor.ok) {
    throw new GreskaCrm(odgovor.status, podaci?.code ?? "nepoznato", podaci?.message ?? `Brevo: ${odgovor.status}`);
  }
  return podaci as T | null;
}

function idListe(grupa: Grupa) {
  const id = Number(process.env[LISTE[grupa].env]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function crmJePodesen() {
  return !!process.env.BREVO_API_KEY && (Object.keys(LISTE) as Grupa[]).every((g) => idListe(g) !== null);
}

// updateEnabled: ko je već u bazi samo se dopuni. Ko se ranije odjavio ostaje odjavljen.
function sacuvajKontakt(email: string, grupa: Grupa, atributi: Record<string, string>) {
  return brevo("POST", "/contacts", { email, attributes: atributi, listIds: [idListe(grupa)], updateEnabled: true });
}

export async function prijaviNaNewsletter({ email, godine, interesovanja }: Prijava) {
  await sacuvajKontakt(email, godine === "18-24" ? "studenti" : "zaposleni", {
    GODINE: godine,
    INTERESOVANJA: interesovanja.join(", "),
  });
}

// Kupac koji je na plaćanju štiklirao da želi newsletter.
// Atributi FIRSTNAME i LASTNAME postoje u svakom Brevo nalogu.
export async function dodajKupca(kupac: { email: string; ime: string; prezime: string }) {
  await sacuvajKontakt(kupac.email, "kupci", { FIRSTNAME: kupac.ime, LASTNAME: kupac.prezime });
}
