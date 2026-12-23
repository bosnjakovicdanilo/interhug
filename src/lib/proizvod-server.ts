import { cache } from "react";
import { proizvodIzKesa } from "@/lib/kes-kataloga";

// Isti rezultat za naslov stranice i sadržaj, bez drugog upita u istom zahtevu.
export const proizvodZaStranicu = cache(async (slug: string) =>
  /^[a-z0-9-]{1,160}$/.test(slug) ? proizvodIzKesa(slug) : null,
);
