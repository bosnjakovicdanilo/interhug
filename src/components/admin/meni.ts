import type { Uloga } from "@/db/schema/korisnici";

// Stavke admin menija. Ko završi svoju stranicu, ovde stavi `gotovo: true`.
// Do tada se stavka vidi kao „uskoro“, bez linka.
export type StavkaMenija = {
  href: string;
  naziv: string;
  uloge: Uloga[];
  gotovo: boolean;
};

export const STAVKE_MENIJA: StavkaMenija[] = [
  { href: "/admin", naziv: "Pregled", uloge: ["ADMIN", "MENADZER"], gotovo: true },
  { href: "/admin/proizvodi", naziv: "Proizvodi", uloge: ["ADMIN", "MENADZER"], gotovo: true },
  { href: "/admin/porudzbine", naziv: "Porudžbine", uloge: ["ADMIN", "MENADZER"], gotovo: true }, // zadatak 28
  { href: "/admin/kuponi", naziv: "Kuponi", uloge: ["ADMIN", "MENADZER"], gotovo: true }, // zadatak 23
  { href: "/admin/recenzije", naziv: "Recenzije", uloge: ["ADMIN", "MENADZER"], gotovo: true }, // zadatak 25
  { href: "/admin/korisnici", naziv: "Korisnici", uloge: ["ADMIN"], gotovo: false }, // zadatak 27
  { href: "/admin/analitika", naziv: "Analitika", uloge: ["ADMIN"], gotovo: false }, // zadatak 30
];

export function meniZaUlogu(uloga: Uloga) {
  return STAVKE_MENIJA.filter((s) => s.uloge.includes(uloga));
}
