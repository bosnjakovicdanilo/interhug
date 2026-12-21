"use client";

import Image from "next/image";
import Link from "next/link";
import { RiAddLine, RiDeleteBin6Line, RiSubtractLine } from "@remixicon/react";
import { formatCena } from "@/lib/format";
import { maksZaStavku, useKorpa, type Napomena, type StavkaKorpe as Stavka } from "./CartProvider";

function tekstNapomene(napomena: Napomena | undefined, stavka: Stavka) {
  if (stavka.dostupno === false || napomena === "nedostupno") return "Nije više dostupno.";
  if (napomena === "zaliha") return `Na stanju je još ${stavka.maksKolicina}, količina je smanjena.`;
  if (napomena === "cena") return "Cena je promenjena.";
  return null;
}

// Jedna stavka u korpi: slika, naziv, veličina i boja, količina (+/−), cena i brisanje.
export function StavkaKorpe({ stavka, onNavigacija }: { stavka: Stavka; onNavigacija?: () => void }) {
  const { promeniKolicinu, ukloni, napomene } = useKorpa();
  const maks = maksZaStavku(stavka);
  const nedostupno = stavka.dostupno === false;
  const napomena = tekstNapomene(napomene[stavka.varijantaId], stavka);
  const href = `/proizvodi/${stavka.proizvodSlug}`;

  return (
    <li className={`flex gap-4 py-4 ${nedostupno ? "opacity-70" : ""}`}>
      <Link href={href} onClick={onNavigacija} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl bg-paper-dark sm:w-24">
        {stavka.slika && <Image src={stavka.slika} alt={stavka.naziv} fill sizes="96px" className="object-contain p-1.5" />}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <Link href={href} onClick={onNavigacija} className="font-bold leading-tight hover:text-wine">
            {stavka.naziv}
          </Link>
          <p className="whitespace-nowrap font-bold">{formatCena(stavka.cena * (nedostupno ? 1 : stavka.kolicina))}</p>
        </div>
        <p className="text-sm text-carbon/60">
          {stavka.velicina === "UNI" ? "Jedna veličina" : `Veličina ${stavka.velicina}`} · {stavka.boja}
          {stavka.kolicina > 1 && !nedostupno && <> · {formatCena(stavka.cena)} po komadu</>}
        </p>
        {napomena && (
          <p role="status" className="text-sm font-medium text-crimson">
            {napomena}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {nedostupno ? (
            <span className="text-sm text-carbon/60">Ukloni iz korpe da nastaviš.</span>
          ) : (
            <div className="flex items-center rounded-full border-[1.5px] border-carbon/15" role="group" aria-label={`Količina, ${stavka.naziv}`}>
              <button
                type="button"
                className="grid size-9 place-items-center rounded-full hover:bg-paper-dark disabled:opacity-40"
                aria-label="Smanji količinu"
                onClick={() => promeniKolicinu(stavka.varijantaId, stavka.kolicina - 1)}
                disabled={stavka.kolicina <= 1}
              >
                <RiSubtractLine className="size-4" />
              </button>
              <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">
                {stavka.kolicina}
              </span>
              <button
                type="button"
                className="grid size-9 place-items-center rounded-full hover:bg-paper-dark disabled:opacity-40"
                aria-label="Povećaj količinu"
                onClick={() => promeniKolicinu(stavka.varijantaId, stavka.kolicina + 1)}
                disabled={stavka.kolicina >= maks}
              >
                <RiAddLine className="size-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => ukloni(stavka.varijantaId)}
            className="inline-flex items-center gap-1 text-sm font-bold text-carbon/60 hover:text-crimson"
          >
            <RiDeleteBin6Line className="size-4" /> Ukloni
          </button>
        </div>
      </div>
    </li>
  );
}
