import type { Uloga } from "@/db/schema/korisnici";

// Ko sme na koje stranice. Koriste ga proxy.ts (brza provera iz tokena)
// i zahtevajUlogu() u stranicama (konačna provera iz baze).

export const ADMIN_I_MENADZER: Uloga[] = ["ADMIN", "MENADZER"];
export const SAMO_ADMIN: Uloga[] = ["ADMIN"];

// Delovi admin panela koje vidi samo ADMIN (menadžer ne vidi korisnike ni analitiku).
const SAMO_ADMIN_PUTANJE = ["/admin/korisnici", "/admin/analitika"];

// Sačuvani proizvodi su deo naloga (srce u headeru vodi pravo tu).
export const SACUVANO = "/nalog/sacuvano";

function pocinjeSa(putanja: string, prefiks: string) {
  return putanja === prefiks || putanja.startsWith(prefiks + "/");
}

// null = javna stranica, [] = bilo koji prijavljen korisnik, inače spisak dozvoljenih uloga.
export function dozvoljeneUloge(putanja: string): Uloga[] | null {
  if (SAMO_ADMIN_PUTANJE.some((p) => pocinjeSa(putanja, p))) return SAMO_ADMIN;
  if (pocinjeSa(putanja, "/admin")) return ADMIN_I_MENADZER;
  if (pocinjeSa(putanja, "/nalog")) return [];
  return null;
}

export function imaPravo(uloga: Uloga, dozvoljene: Uloga[]) {
  return dozvoljene.length === 0 || dozvoljene.includes(uloga);
}

// Gde da ode prijavljen korisnik koji nema pravo na stranicu.
export function putanjaBezPrava(uloga: Uloga, putanja: string) {
  // Menadžer koji pokuša /admin/korisnici vraća se na početak admin panela.
  if (pocinjeSa(putanja, "/admin") && ADMIN_I_MENADZER.includes(uloga)) return "/admin";
  return "/";
}
