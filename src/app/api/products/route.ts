import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { dostupniFilteri, parsirajFiltere, pretraziProizvode } from "@/lib/katalog";

// GET /api/products: lista aktivnih proizvoda sa pretragom, filterima, sortiranjem i paginacijom.
//
// Parametri (svi opcioni):
//   q            pretraga po nazivu, opisu, kolekciji, šifri i kategoriji (bez obzira na kvačice)
//   kategorija   slug, više vrednosti: ?kategorija=majice,duksevi
//   velicina     XS, S, M, L, XL, 2XL, UNI, 36-40, 41-46 (više vrednosti)
//   boja         naziv boje, npr. Crna ili Bez (više vrednosti)
//   cenaOd, cenaDo   cena u RSD
//   kolekcija    npr. Zima 2026/27
//   istaknut     true za istaknute (početna strana)
//   naStanju     true za samo ono što ima na zalihi
//   sort         preporuceno (podrazumevano), najnovije, cena-rastuce, cena-opadajuce, naziv
//   page, limit  podrazumevano 1 i 12, limit najviše 48
//
// Odgovor: { data: Proizvod[], meta: { page, limit, total, totalPages, filteri } }
export async function GET(request: NextRequest) {
  const filteri = parsirajFiltere(request.nextUrl.searchParams);
  if (!filteri.ok) return fail("VALIDATION_ERROR", filteri.poruka, 400);

  try {
    const [rezultat, dostupni] = await Promise.all([
      pretraziProizvode(filteri.podaci),
      dostupniFilteri(),
    ]);
    return ok(rezultat.proizvodi, undefined, { ...rezultat.meta, filteri: dostupni });
  } catch (greska) {
    console.error("Greška pri čitanju kataloga:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
