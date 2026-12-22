// Podaci za stranicu kolekcije (zadatak 14)
import { parsirajFiltere } from "@/lib/katalog";
import { proizvodiIzKesa } from "@/lib/kes-kataloga";

export const KOLEKCIJA = "Zima 2026/27";

export async function proizvodiKolekcije(naziv: string) {
  const filteri = parsirajFiltere(new URLSearchParams({ kolekcija: naziv, limit: "48" }));
  if (!filteri.ok) throw new Error(filteri.poruka);
  return (await proizvodiIzKesa(filteri.podaci)).proizvodi;
}
