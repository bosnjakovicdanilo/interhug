import type { ProizvodUListi } from "@/lib/katalog";
import { ProductCard } from "./ProductCard";

const KOLONE = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

export function MrezaProizvoda({ proizvodi, kolone = 4 }: { proizvodi: ProizvodUListi[]; kolone?: keyof typeof KOLONE }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 ${KOLONE[kolone]}`}>
      {proizvodi.map((p) => (
        <li key={p.id}>
          <ProductCard
            proizvod={{
              slug: p.slug,
              naziv: p.naziv,
              cena: p.cena,
              slika: p.slika ?? "/brand/znak-crni.svg",
              kolekcija: p.sifra,
              podnaslov: p.kategorija.naziv,
              rasprodato: !p.naStanju,
            }}
          />
        </li>
      ))}
    </ul>
  );
}

export function KosturMreze({ broj = 4, kolone = 4 }: { broj?: number; kolone?: keyof typeof KOLONE }) {
  return (
    <div role="status" aria-label="Učitavanje proizvoda" className={`grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 ${KOLONE[kolone]}`}>
      {Array.from({ length: broj }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-paper-dark" />
          <div className="h-[78px] sm:h-[60px]" />
        </div>
      ))}
    </div>
  );
}
