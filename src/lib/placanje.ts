// Podaci o načinima plaćanja (zadatak 22). Deli ih forma za plaćanje i stranica potvrde.
import type { MetodPlacanja } from "@/db/schema";

// Cena dostave u RSD. Dostavu plaća kupac; kupon (zadatak 23) može da je poništi.
export const CENA_DOSTAVE = 350;

export const NAZIV_METODA: Record<MetodPlacanja, string> = {
  POUZECEM: "Pouzećem",
  KARTICA: "Platnom karticom",
  UPLATNICA: "Uplatnicom na račun",
};

export const OPIS_METODA: Record<MetodPlacanja, string> = {
  POUZECEM: "Plaćate kuriru gotovinom ili karticom prilikom preuzimanja paketa.",
  KARTICA: "Bezbedno plaćanje preko Stripe-a (test mod, nijedna kartica se stvarno ne zadužuje).",
  UPLATNICA: "Dobijate podatke za uplatu; paket šaljemo kad uplata stigne.",
};

// Podaci za uplatu na račun. Broj računa još nije poznat: tim ga upisuje ovde.
export const PODACI_ZA_UPLATU = {
  primalac: "Interhug, Beograd",
  racun: "[POPUNITI: broj tekućeg računa]",
  sifraPlacanja: "289",
  svrha: "Uplata za porudžbinu",
};

// Status porudžbine kako ga vidi kupac (potvrda porudžbine i nalog).
export const STATUS_PORUDZBINE = {
  NOVA: { naziv: "Primljena", boja: "bg-pacific-cyan" },
  PLACENA: { naziv: "Plaćena", boja: "bg-sea-green" },
  POSLATA: { naziv: "Poslata", boja: "bg-velvet-orchid" },
  ISPORUCENA: { naziv: "Isporučena", boja: "bg-pine-teal" },
  OTKAZANA: { naziv: "Otkazana", boja: "bg-crimson" },
} as const;
