// Tipovi podataka koje API vraća, a komponente prikazuju. Isti su na serveru i u browseru,
// pa TypeScript odmah prijavi ako se nešto promeni samo na jednoj strani.
import type { BojaProizvoda, Velicina } from "@/db/schema";

export type KategorijaUKatalogu = { slug: string; naziv: string };

// Proizvod u listi (kartica u prodavnici, pretraga, početna).
export type ProizvodUListi = {
  id: string;
  slug: string;
  sifra: string;
  naziv: string;
  kratakOpis: string;
  cena: number;
  slika: string | null; // prva slika, za ProductCard
  slike: string[];
  kolekcija: string | null;
  kategorija: KategorijaUKatalogu;
  boje: BojaProizvoda[];
  velicine: Velicina[]; // veličine koje su na stanju, poređane XS → 2XL
  naStanju: boolean;
  istaknut: boolean;
  datumKreiranja: Date;
};

export type VarijantaProizvoda = {
  id: string;
  sku: string;
  velicina: Velicina;
  boja: string;
  zaliha: number;
};

// Proizvod na svojoj stranici: sve iz liste + opis, materijal i varijante.
export type ProizvodDetalji = ProizvodUListi & {
  opis: string;
  materijal: string | null;
  varijante: VarijantaProizvoda[];
};

export type KategorijaSaBrojem = KategorijaUKatalogu & { id: string; brojProizvoda: number };

export type DostupniFilteri = {
  velicine: Velicina[];
  boje: BojaProizvoda[];
  cena: { min: number; max: number } | null;
};
