// Podaci za početnu i kolekcije (zadatak 14). Kratko se keširaju: isti su za sve posetioce.
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { parsirajFiltere, pretraziProizvode } from "@/lib/katalog";

export const KOLEKCIJA = "Zima 2026/27";

async function izKataloga(parametri: string) {
  "use cache";
  cacheLife("minutes");
  const filteri = parsirajFiltere(new URLSearchParams(parametri));
  if (!filteri.ok) throw new Error(filteri.poruka);
  return (await pretraziProizvode(filteri.podaci)).proizvodi;
}

// connection(): čita se tek kad stigne poseta, pa build radi i bez baze.
export async function istaknutiProizvodi() {
  await connection();
  return izKataloga("istaknut=true&naStanju=true&limit=4");
}

export async function proizvodiKolekcije(naziv: string) {
  await connection();
  return izKataloga(new URLSearchParams({ kolekcija: naziv, limit: "48" }).toString());
}
