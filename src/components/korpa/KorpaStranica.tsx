"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui";
import { formatCena } from "@/lib/format";
import { useKorpa } from "./CartProvider";
import { PoljeKupona } from "./PoljeKupona";
import { StavkaKorpe } from "./StavkaKorpe";
import { useKupon } from "./useKupon";

export function KorpaStranica() {
  const { stavke, ucitano, osvezi, ukupno, brojStavki, isprazni, proverava } = useKorpa();
  const kupon = useKupon();
  const popust = kupon.vazi?.popust ?? 0;

  // Provera cena i zaliha pri otvaranju stranice.
  useEffect(() => {
    if (ucitano) osvezi();
  }, [ucitano, osvezi]);

  if (!ucitano) return <div key="ucitavanje" aria-hidden className="h-64 animate-pulse list-papira" />;

  if (!stavke.length) {
    return (
      <div className="flex flex-col items-start gap-4 list-papira p-6 sm:p-10">
        <p className="text-xl font-bold">Korpa je prazna.</p>
        <p className="text-carbon/70">Pogledaj kolekciju Zima 2026/27 i pronađi nešto što grli.</p>
        <ButtonLink href="/prodavnica">Idi u prodavnicu</ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <section aria-label="Stavke u korpi" className="list-papira px-5 sm:px-8">
        <ul className="divide-y divide-carbon/10">
          {stavke.map((s) => (
            <StavkaKorpe key={s.varijantaId} stavka={s} />
          ))}
        </ul>
        <div className="flex justify-end border-t border-carbon/10 py-4">
          <button type="button" onClick={isprazni} className="text-sm font-bold text-carbon/70 hover:text-crimson">
            Isprazni korpu
          </button>
        </div>
      </section>

      <aside aria-label="Pregled porudžbine" className="pocepano flex flex-col gap-4 list-papira rounded-b-none p-6 pb-10 sm:p-8 sm:pb-11 lg:sticky lg:top-28">
        <h2 className="text-xl font-black uppercase">Pregled</h2>
        <dl className="flex flex-col gap-2">
          <div className="flex justify-between">
            <dt className="text-carbon/70">Proizvodi ({brojStavki})</dt>
            <dd className="font-bold">{formatCena(ukupno)}</dd>
          </div>
          {popust > 0 && (
            <div className="flex justify-between text-wine">
              <dt>Popust ({kupon.vazi?.kod})</dt>
              <dd className="font-bold">−{formatCena(popust)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-carbon/70">Dostava</dt>
            <dd className="text-right text-sm text-carbon/70">
              {kupon.vazi?.tip === "BESPLATNA_DOSTAVA" ? "Besplatna" : "Računa se na plaćanju"}
            </dd>
          </div>
        </dl>
        <PoljeKupona kupon={kupon} />
        <div className="flex items-baseline justify-between border-t border-carbon/10 pt-4">
          <span className="font-bold">Međuzbir</span>
          <span className="text-2xl font-black" aria-live="polite">
            {formatCena(Math.max(0, ukupno - popust))}
          </span>
        </div>
        <ButtonLink href="/placanje" punaSirina aria-disabled={!brojStavki} className={brojStavki ? "" : "pointer-events-none opacity-50"}>
          Nastavi na plaćanje
        </ButtonLink>
        <ButtonLink href="/prodavnica" varijanta="ghost" punaSirina>
          Nastavi kupovinu
        </ButtonLink>
        {proverava && <p className="text-sm text-carbon/70">Proveravam cene i zalihe…</p>}
      </aside>
    </div>
  );
}
