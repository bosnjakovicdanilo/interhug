import type { Uloga } from "@/db/schema/korisnici";

// Nazivi uloga za prikaz (i u serverskim i u klijentskim komponentama).
export const NAZIV_ULOGE: Record<Uloga, string> = { ADMIN: "Admin", MENADZER: "Menadžer", KUPAC: "Kupac" };
