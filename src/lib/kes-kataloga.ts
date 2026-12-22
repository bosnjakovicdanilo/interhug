// Keš kataloga. Proizvodi, filteri i ocene su isti za sve posetioce, pa se ne čitaju iz baze pri svakom otvaranju.
// Zato prodavnica, kolekcije i proizvodi mogu da se pripreme unapred i otvore bez čekanja.
// Posle svake izmene (admin, porudžbina, recenzija) API ruta zove osveziKatalog().
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import {
  pretraziProizvode,
  proizvodPoSlugu,
  sveKategorije,
  type FilteriKataloga,
} from "@/lib/katalog";
import { povezaniProizvodi } from "@/lib/povezani";
import { oceneProizvoda } from "@/lib/recenzije";

export const OZNAKA_KATALOGA = "katalog";

export function osveziKatalog() {
  revalidateTag(OZNAKA_KATALOGA, { expire: 0 });
}

export async function kategorijeIzKesa() {
  "use cache";
  cacheLife("minutes");
  cacheTag(OZNAKA_KATALOGA);
  return sveKategorije();
}

export async function proizvodiIzKesa(filteri: FilteriKataloga) {
  "use cache";
  cacheLife("minutes");
  cacheTag(OZNAKA_KATALOGA);
  return pretraziProizvode(filteri);
}

export async function proizvodIzKesa(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(OZNAKA_KATALOGA);
  return proizvodPoSlugu(slug);
}

export async function povezaniIzKesa(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(OZNAKA_KATALOGA);
  return povezaniProizvodi([slug]);
}

export async function oceneIzKesa(proizvodIds: string[]) {
  "use cache";
  cacheLife("minutes");
  cacheTag(OZNAKA_KATALOGA);
  return oceneProizvoda(proizvodIds);
}
