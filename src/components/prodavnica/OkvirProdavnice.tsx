"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { RiCloseLine, RiEqualizerLine } from "@remixicon/react";
import { Button, Drawer, Select } from "@/components/ui";
import {
  brojAktivnih,
  brojProizvoda,
  linkProdavnice,
  opisCene,
  OPCIJE_SORTIRANJA,
  PRAZNI_FILTERI,
  type OpcijeFiltera,
  type StanjeFiltera,
} from "@/lib/prodavnica";
import { PanelFiltera } from "./PanelFiltera";

type OkvirProps = {
  kategorija?: string;
  stanje: StanjeFiltera;
  opcije: OpcijeFiltera;
  ukupno: number;
  children: ReactNode; // proizvodi, iscrtani na serveru
};

// Filteri, sortiranje i broj rezultata oko liste proizvoda. Stanje je u URL-u:
// svaka promena otvara novu adresu, a server vraća novu listu.
export function OkvirProdavnice({ kategorija, stanje, opcije, ukupno, children }: OkvirProps) {
  const router = useRouter();
  const [ucitava, pokreni] = useTransition();
  // Izbor se vidi odmah, pa brzi klikovi jedan za drugim ne poništavaju prethodne.
  const [filteri, postaviFiltere] = useOptimistic(stanje);
  const [panelOtvoren, setPanelOtvoren] = useState(false);

  function promeni(izmena: Partial<StanjeFiltera>) {
    const novo = { ...filteri, ...izmena };
    pokreni(() => {
      postaviFiltere(novo);
      router.push(linkProdavnice(kategorija, novo), { scroll: false });
    });
  }

  const ponisti = () => promeni({ ...PRAZNI_FILTERI, cenaOd: undefined, cenaDo: undefined, sort: filteri.sort });
  const aktivnih = brojAktivnih(filteri);

  const oznake = [
    ...filteri.velicine.map((v) => ({
      kljuc: `velicina-${v}`,
      naziv: v,
      ukloni: () => promeni({ velicine: filteri.velicine.filter((x) => x !== v) }),
    })),
    ...filteri.boje.map((b) => ({
      kljuc: `boja-${b}`,
      naziv: opcije.boje.find((o) => o.vrednost === b)?.naziv ?? b,
      ukloni: () => promeni({ boje: filteri.boje.filter((x) => x !== b) }),
    })),
    ...(filteri.cenaOd !== undefined || filteri.cenaDo !== undefined
      ? [{ kljuc: "cena", naziv: opisCene(filteri), ukloni: () => promeni({ cenaOd: undefined, cenaDo: undefined }) }]
      : []),
  ];

  const panel = <PanelFiltera filteri={filteri} opcije={opcije} onPromena={promeni} />;

  return (
    <div className="pt-8">
      {/* Na telefonu su isti filteri u panelu sa strane */}
      <section aria-label="Filteri" className="mb-5 hidden border-y border-carbon/15 lg:block">
        {panel}
      </section>

      <section aria-label="Proizvodi" aria-busy={ucitava}>
        <div className="mb-6 flex min-h-[50px] flex-wrap items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <p aria-live="polite" className="w-full text-center text-sm text-carbon/70 sm:w-auto lg:text-left lg:text-base">
            {ucitava ? "Tražim…" : brojProizvoda(ukupno)}
          </p>
          <div className="hidden lg:block">
            {aktivnih > 0 && (
              <button type="button" onClick={ponisti} className="min-h-11 font-bold underline underline-offset-4 hover:text-wine">
                Poništi filtere
              </button>
            )}
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto lg:justify-self-end">
            <Button
              varijanta="secondary"
              velicina="sm"
              className="h-[50px] shrink-0 lg:hidden"
              aria-expanded={panelOtvoren}
              onClick={() => setPanelOtvoren(true)}
            >
              <RiEqualizerLine className="size-4" aria-hidden />
              Filteri{aktivnih > 0 && ` (${aktivnih})`}
            </Button>
            <Select
              aria-label="Sortiranje"
              className="flex-1 sm:w-56"
              opcije={OPCIJE_SORTIRANJA}
              value={filteri.sort}
              onChange={(e) => promeni({ sort: e.target.value as StanjeFiltera["sort"] })}
            />
          </div>
        </div>

        {oznake.length > 0 && (
          <ul aria-label="Izabrani filteri" className="mb-6 flex flex-wrap items-center justify-center gap-2 lg:hidden">
            {oznake.map((o) => (
              <li key={o.kljuc}>
                <button
                  type="button"
                  onClick={o.ukloni}
                  aria-label={`Ukloni filter ${o.naziv}`}
                  className="flex items-center gap-1.5 rounded-full bg-carbon py-2 pl-3.5 pr-2.5 text-sm font-bold text-snow transition hover:bg-wine"
                >
                  {o.naziv}
                  <RiCloseLine className="size-4" aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={ponisti} className="px-2 py-2 text-sm font-bold underline underline-offset-4 hover:text-wine">
                Poništi sve
              </button>
            </li>
          </ul>
        )}

        <div className={`transition-opacity duration-200 ${ucitava ? "opacity-50" : ""}`}>{children}</div>
      </section>

      <Drawer
        otvoren={panelOtvoren}
        onClose={() => setPanelOtvoren(false)}
        naslov="Filteri"
        strana="levo"
        footer={
          <div className="flex flex-col gap-2">
            <Button punaSirina onClick={() => setPanelOtvoren(false)}>
              {ucitava ? "Tražim…" : `Prikaži ${brojProizvoda(ukupno)}`}
            </Button>
            {aktivnih > 0 && (
              <Button varijanta="ghost" punaSirina onClick={ponisti}>
                Poništi sve
              </Button>
            )}
          </div>
        }
      >
        {panel}
      </Drawer>
    </div>
  );
}
