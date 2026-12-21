"use client";

import Image from "next/image";
import { useState } from "react";

export function Galerija({ slike, naziv }: { slike: string[]; naziv: string }) {
  const [izabrana, setIzabrana] = useState(0);
  const glavna = slike[izabrana] ?? "/brand/znak-crni.svg";

  return (
    <div className="flex flex-col gap-3 self-start lg:sticky lg:top-24">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-paper-dark">
        <Image
          src={glavna}
          alt={slike.length > 1 ? `${naziv}, slika ${izabrana + 1} od ${slike.length}` : naziv}
          fill
          preload
          sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
          className={glavna.endsWith(".svg") ? "object-contain p-10" : "object-cover"}
        />
      </div>

      {slike.length > 1 && (
        <ul aria-label="Slike proizvoda" className="flex flex-wrap gap-2">
          {slike.map((slika, i) => (
            <li key={slika}>
              <button
                type="button"
                onClick={() => setIzabrana(i)}
                aria-label={`Prikaži sliku ${i + 1}`}
                aria-pressed={i === izabrana}
                className={`relative block h-24 w-20 overflow-hidden rounded-xl border-2 bg-paper-dark ${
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
