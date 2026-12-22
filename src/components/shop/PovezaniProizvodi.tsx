import type { ProizvodUListi } from "@/lib/katalog";
import { ProductCard } from "./ProductCard";

type PovezaniProps = {
  upsell: ProizvodUListi[];
  crossSell: ProizvodUListi[];
  className?: string;
};

// Dve grupe jedna pored druge, na stranici proizvoda i u korpi (zadatak 18).
export function PovezaniProizvodi({ upsell, crossSell, className = "" }: PovezaniProps) {
  const grupe = [
    { naslov: "Ide uz ovo", proizvodi: crossSell },
    { naslov: "Probaj i ovo", proizvodi: upsell },
  ].filter((g) => g.proizvodi.length > 0);
  if (grupe.length === 0) return null;

  return (
    <div className={`flex flex-col justify-center gap-14 lg:flex-row lg:gap-5 ${className}`}>
      {grupe.map((g) => (
        <section key={g.naslov} className="lg:w-1/2">
          <h2 className="mb-7 text-center text-3xl font-black uppercase leading-none sm:text-4xl">{g.naslov}</h2>
          <ul className="flex justify-center gap-3.5 md:gap-5">
            {g.proizvodi.map((p) => (
              <li key={p.id} className="w-1/2 max-w-xs">
                <ProductCard proizvod={{ slug: p.slug, naziv: p.naziv, cena: p.cena, slika: p.slika ?? "/brand/znak-crni.svg" }} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
