"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui";
import { Drawer } from "@/components/ui/Drawer";
import { formatCena } from "@/lib/format";
import { useKorpa } from "./CartProvider";
import { StavkaKorpe } from "./StavkaKorpe";

// Korpa sa strane (otvara je ikonica u headeru i dugme „Dodaj u korpu“).
export function KorpaDrawer() {
  const { stavke, otvorena, zatvori, osvezi, ukupno, brojStavki } = useKorpa();

  useEffect(() => {
    if (otvorena) osvezi();
  }, [otvorena, osvezi]);

  const ima = stavke.length > 0;

  return (
    <Drawer
      otvoren={otvorena}
      onClose={zatvori}
      naslov={brojStavki ? `Korpa (${brojStavki})` : "Korpa"}
      footer={
        ima ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span className="font-bold">Međuzbir</span>
              <span className="text-xl font-black">{formatCena(ukupno)}</span>
            </div>
            <p className="text-sm text-carbon/70">Dostava se računa na plaćanju.</p>
            <ButtonLink href="/placanje" punaSirina onClick={zatvori} aria-disabled={!brojStavki}>
              Nastavi na plaćanje
            </ButtonLink>
            <ButtonLink href="/korpa" varijanta="secondary" punaSirina onClick={zatvori}>
              Pogledaj korpu
            </ButtonLink>
          </div>
        ) : undefined
      }
    >
      {ima ? (
        <ul className="divide-y divide-carbon/10">
          {stavke.map((s) => (
            <StavkaKorpe key={s.varijantaId} stavka={s} onNavigacija={zatvori} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-4 py-8">
          <p className="text-lg font-bold">Korpa je prazna.</p>
          <p className="text-carbon/70">Pronađi nešto što grli.</p>
          <ButtonLink href="/prodavnica" onClick={zatvori}>
            Idi u prodavnicu
          </ButtonLink>
        </div>
      )}
    </Drawer>
  );
}
