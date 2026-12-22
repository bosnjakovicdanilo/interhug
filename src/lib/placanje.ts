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

// Podaci za uplatu na račun. Broj računa je primer za studentski projekat (brend još nema pravi račun).
export const PODACI_ZA_UPLATU = {
  primalac: "Interhug, Beograd",
  racun: "160-0000000000000-00 (primer)",
  sifraPlacanja: "289",
  svrha: "Uplata za porudžbinu",
};

// Status porudžbine kako ga vidi kupac (potvrda porudžbine i nalog). Boje su iste kao u adminu.
export const STATUS_PORUDZBINE = {
  NOVA: { naziv: "Primljena", boja: "bg-tangerine text-carbon" },
  PLACENA: { naziv: "Plaćena", boja: "bg-dark-teal text-snow" },
  POSLATA: { naziv: "Poslata", boja: "bg-velvet-orchid text-snow" },
  ISPORUCENA: { naziv: "Isporučena", boja: "bg-pine-teal text-snow" },
  OTKAZANA: { naziv: "Otkazana", boja: "bg-carbon/15 text-carbon" },
} as const;
