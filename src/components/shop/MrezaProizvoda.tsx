import type { ProizvodUListi } from "@/shared/types";
import { oceneProizvoda } from "@/lib/recenzije";
import { ProductCard } from "./ProductCard";

const U_REDU = 4; // na širokom ekranu

// Nepun poslednji red stoji na sredini.
const mreza = "flex flex-wrap justify-center gap-x-3.5 gap-y-8 md:gap-x-5";
const kartica = "w-[calc((100%-14px)/2)] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)]";

type MrezaProps = {
  proizvodi: ProizvodUListi[];
  naVrhu?: boolean; // mreža je prva na stranici, pa se slike iz prvog reda ne učitavaju odloženo
};

export async function MrezaProizvoda({ proizvodi, naVrhu }: MrezaProps) {
  const ocene = await oceneProizvoda(proizvodi.map((p) => p.id)); // prosečna ocena, zadatak 25
  return (
    <ul className={mreza}>
      {proizvodi.map((p, i) => (
        <li key={p.id} className={kartica}>
          <ProductCard
            slika={!naVrhu || i >= U_REDU ? undefined : i === 0 ? "prva" : "vidljiva"}
            proizvod={{
              slug: p.slug,
              naziv: p.naziv,
              cena: p.cena,
              slika: p.slika ?? "/brand/znak-crni.svg",
              rasprodato: !p.naStanju,
              prosecnaOcena: ocene.get(p.id)?.prosek,
              brojRecenzija: ocene.get(p.id)?.broj,
            }}
          />
        </li>
      ))}
    </ul>
  );
}

export function KosturMreze({ broj = 4 }: { broj?: number }) {
  return (
    <div role="status" aria-label="Učitavanje proizvoda" className={mreza}>
      {Array.from({ length: broj }, (_, i) => (
        <div key={i} className={kartica}>
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-paper-dark" />
          <div className="h-[60px]" />
        </div>
      ))}
    </div>
  );
}
