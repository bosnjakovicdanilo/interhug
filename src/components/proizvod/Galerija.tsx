"use client";

import Image from "next/image";
import { useState } from "react";
import { SlikaProizvoda } from "@/components/shop/SlikaProizvoda";

type GalerijaProps = {
  slike: string[];
  opis: string;
  uProzoru?: boolean; // slika staje cela u raspoloživ prostor
};

export function Galerija({ slike, opis, uProzoru }: GalerijaProps) {
  const [izabrana, setIzabrana] = useState(0);
  const glavna = slike[izabrana] ?? "/brand/znak-crni.svg";

  return (
    <div className={uProzoru ? "@container-size relative grid h-full place-items-center" : "flex flex-col gap-3 self-start lg:sticky lg:top-24"}>
      <SlikaProizvoda
        slika={glavna}
        alt={slike.length > 1 ? `${opis}, slika ${izabrana + 1} od ${slike.length}` : opis}
        sizes={uProzoru ? "(min-width: 768px) 600px, 90vw" : "(min-width: 1280px) 700px, (min-width: 1024px) 56vw, 120vw"}
        ucitaj="prva"
        className={uProzoru ? "w-[min(100cqw,80cqh)]" : "rounded-3xl"}
      />

      {slike.length > 1 && (
        <ul aria-label="Slike proizvoda" className={`flex flex-wrap gap-2 ${uProzoru ? "absolute inset-x-3 bottom-3 justify-center" : ""}`}>
          {slike.map((slika, i) => (
            <li key={slika}>
              <button
                type="button"
                onClick={() => setIzabrana(i)}
                aria-label={`Prikaži sliku ${i + 1}`}
                aria-pressed={i === izabrana}
                className={`relative block ${uProzoru ? "h-15 w-12" : "h-24 w-20"} overflow-hidden rounded-xl border-2 bg-paper-dark ${
                  i === izabrana ? "border-carbon" : "border-transparent hover:border-carbon/30"
                }`}
              >
                <Image src={slika} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
