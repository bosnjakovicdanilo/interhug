"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { RiCloseLine } from "@remixicon/react";
import { ButtonLink } from "@/components/ui";
import { useUBrowseru, useZatvaranje } from "@/components/ui/useZatvaranje";
import { formatCena } from "@/lib/format";
import { useKorpa } from "./CartProvider";
import { StavkaKorpe } from "./StavkaKorpe";

// 1 zagrljaj, 2 zagrljaja, 5 zagrljaja
const zagrljaja = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "zagrljaj" : "zagrljaja"}`;

const isprekidano = "border-t-2 border-dashed border-carbon/20";

// Korpa kao račun iz kase: izlazi ispod headera (otvara je ikonica u headeru i dugme „Dodaj u korpu“).
export function RacunKorpe() {
  const { stavke, otvorena, zatvori, osvezi, ukupno, brojStavki } = useKorpa();
  const uBrowseru = useUBrowseru();
  const racun = useRef<HTMLElement>(null);
  useZatvaranje(otvorena, zatvori);

  useEffect(() => {
    if (!otvorena) return;
    osvezi();
    racun.current?.focus({ preventScroll: true });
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
        className={`pointer-events-none absolute right-[clamp(8px,1.6vw,28px)] top-[calc(var(--visina-headera)+4px)] w-[min(420px,calc(100vw-16px))] transition-opacity duration-200 max-sm:inset-x-2 max-sm:w-auto ${
          otvorena ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Prorez štampača iz kog račun izlazi */}
        <div aria-hidden className="relative z-10 h-4 rounded-full bg-carbon shadow-[inset_0_2px_3px_#000,0_1px_0_rgb(255_255_255/0.25)]" />

        <div className="-mt-2 overflow-hidden px-3 pb-6">
          <section
            ref={racun}
            role="dialog"
            aria-modal="true"
            aria-label={brojStavki ? `Korpa, ${brojStavki} kom.` : "Korpa"}
            tabIndex={-1}
            data-otvoren={otvorena}
            className="racun pointer-events-auto drop-shadow-[0_14px_18px_rgb(23_23_23/0.35)] outline-none"
          >
            <div className="papir pocepano flex max-h-[calc(100dvh-var(--visina-headera)-44px)] flex-col bg-list">
              <header className="relative px-6 pb-4 pt-8 text-center font-mono">
                <button
                  type="button"
                  onClick={zatvori}
                  aria-label="Zatvori korpu"
                  className="absolute right-3 top-4 grid size-10 place-items-center rounded-full hover:text-crimson"
                >
                  <RiCloseLine className="size-6" />
                </button>
                <Image src="/brand/znak-boja.svg" alt="" width={52} height={41} className="mx-auto mb-2 h-auto w-13" />
                <h2 className="text-xl font-bold uppercase tracking-[0.12em]">Tvoja korpa</h2>
                <p className="mt-0.5 text-sm text-carbon/70">{ima ? `račun za ${zagrljaja(brojStavki)}` : "još bez zagrljaja"}</p>
              </header>

              {ima ? (
                <>
                  <ul className={`skrol mx-6 min-h-0 flex-1 divide-y-2 divide-dashed divide-carbon/15 ${isprekidano}`}>
                    {stavke.map((s) => (
                      <StavkaKorpe key={s.varijantaId} stavka={s} onNavigacija={zatvori} />
                    ))}
                  </ul>
                  <footer className={`mx-6 pb-5 pt-4 ${isprekidano}`}>
                    <p className="flex items-baseline gap-2 font-mono font-bold">
                      <span className="uppercase">Međuzbir</span>
                      <span aria-hidden className="flex-1 -translate-y-1 border-b-2 border-dotted border-carbon/35" />
                      <span className="text-xl">{formatCena(ukupno)}</span>
                    </p>
                    <p className="mb-4 mt-1 font-mono text-xs text-carbon/70">Dostava se računa na plaćanju.</p>
                    <div className="flex flex-col gap-3">
                      <ButtonLink href="/placanje" punaSirina onClick={zatvori} aria-disabled={!brojStavki}>
                        Nastavi na plaćanje
                      </ButtonLink>
                      <ButtonLink href="/korpa" varijanta="secondary" punaSirina onClick={zatvori}>
                        Pogledaj korpu
                      </ButtonLink>
                    </div>
                    <p className="mt-4 text-center font-rukopis text-xl text-wine">Hvala što grliš!</p>
                  </footer>
                </>
              ) : (
                <div className={`mx-6 flex flex-col items-center gap-5 pb-8 pt-6 text-center ${isprekidano}`}>
                  <p className="font-rukopis text-[34px] leading-none text-wine">Neko čeka tvoj zagrljaj</p>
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
