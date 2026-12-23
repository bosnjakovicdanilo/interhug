"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { RiCloseLine } from "@remixicon/react";
import { ButtonLink } from "@/components/ui";
import { useSamoJedno, useUBrowseru, useZatvaranje } from "@/components/ui/useZatvaranje";
import { formatCena } from "@/lib/format";
import { useKorpa } from "./CartProvider";
import { StavkaKorpe } from "./StavkaKorpe";

// 1 zagrljaj, 2 zagrljaja, 5 zagrljaja
const zagrljaja = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "zagrljaj" : "zagrljaja"}`;

const linija = "border-t border-carbon/10";

// Korpa se spušta ispod headera (otvara je ikonica u headeru i dugme „Dodaj u korpu“).
export function PanelKorpe() {
  const { stavke, otvorena, zatvori, osvezi, ukupno, brojStavki } = useKorpa();
  const uBrowseru = useUBrowseru();
  const panel = useRef<HTMLElement>(null);
  useZatvaranje(otvorena, zatvori);
  useSamoJedno(otvorena, zatvori);

  useEffect(() => {
    if (!otvorena) return;
    osvezi();
    panel.current?.focus({ preventScroll: true });
  }, [otvorena, osvezi]);

  if (!uBrowseru) return null;
  const ima = stavke.length > 0;

  return createPortal(
    <div className={`fixed inset-0 z-[44] ${otvorena ? "" : "pointer-events-none"}`} aria-hidden={!otvorena} inert={!otvorena}>
      <div
        onClick={zatvori}
        className={`absolute inset-0 bg-carbon/45 transition-opacity duration-300 ${otvorena ? "opacity-100" : "opacity-0"}`}
      />

      <div
        className={`pointer-events-none absolute right-[clamp(0px,3vw,56px)] top-[var(--visina-headera)] w-[min(456px,100vw)] transition-opacity duration-200 max-sm:inset-x-0 max-sm:w-auto ${
          otvorena ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="overflow-hidden px-4 pb-8 max-sm:px-0">
          <section
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={brojStavki ? `Korpa, ${brojStavki} kom.` : "Korpa"}
            tabIndex={-1}
            data-otvoren={otvorena}
            className="panel-korpe pointer-events-auto overflow-hidden rounded-b-[22px] bg-list shadow-xl shadow-carbon/25 outline-none"
          >
            <div className="flex max-h-[calc(100dvh-var(--visina-headera)-28px)] flex-col">
              <header className="relative px-6 pb-4 pt-6">
                <button
                  type="button"
                  onClick={zatvori}
                  aria-label="Zatvori korpu"
                  className="absolute right-3 top-5 grid size-10 place-items-center rounded-full hover:text-crimson"
                >
                  <RiCloseLine className="size-6" />
                </button>
                <h2 className="text-2xl font-black uppercase leading-none">Tvoja korpa</h2>
                <p className="mt-1.5 font-rukopis text-xl leading-none text-wine">{ima ? `${zagrljaja(brojStavki)} na putu do nekoga` : "još bez zagrljaja"}</p>
              </header>

              {ima ? (
                <>
                  <ul className={`skrol mx-6 min-h-0 flex-1 divide-y divide-carbon/10 ${linija}`}>
                    {stavke.map((s) => (
                      <StavkaKorpe key={s.varijantaId} stavka={s} onNavigacija={zatvori} />
                    ))}
                  </ul>
                  <footer className={`mx-6 pb-5 pt-4 ${linija}`}>
                    <p className="flex items-baseline justify-between gap-2 font-bold">
                      <span>Međuzbir</span>
                      <span className="text-xl">{formatCena(ukupno)}</span>
                    </p>
                    <p className="mb-4 mt-1 text-sm text-carbon/70">Dostava se računa na plaćanju.</p>
                    <div className="flex flex-col gap-3">
                      <ButtonLink href="/placanje" punaSirina onClick={zatvori} aria-disabled={!brojStavki}>
                        Nastavi na plaćanje
                      </ButtonLink>
                      <ButtonLink href="/korpa" varijanta="secondary" punaSirina onClick={zatvori}>
                        Pogledaj korpu
                      </ButtonLink>
                    </div>
                  </footer>
                </>
              ) : (
                <div className={`mx-6 flex flex-col items-center gap-5 pb-9 pt-7 text-center ${linija}`}>
                  <p className="text-xl font-bold">Neko čeka tvoj zagrljaj</p>
                  <p className="text-carbon/70">Izaberi nešto za sebe ili za nekoga koga voliš.</p>
                  <ButtonLink href="/prodavnica" onClick={zatvori}>
                    Idi u prodavnicu
                  </ButtonLink>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  );
}
