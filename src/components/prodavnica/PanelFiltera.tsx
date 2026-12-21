"use client";

import type { ReactNode } from "react";
import { Input } from "@/components/ui";
import type { OpcijeFiltera, StanjeFiltera } from "@/lib/prodavnica";

type PanelProps = {
  filteri: StanjeFiltera;
  opcije: OpcijeFiltera;
  onPromena: (izmena: Partial<StanjeFiltera>) => void;
};

function Blok({ naslov, children }: { naslov: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-carbon/15 py-5">
      <legend className="float-left mb-3 w-full text-xs font-bold uppercase tracking-[0.16em]">{naslov}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

const ukljuciIliIskljuci = (lista: string[], v: string) =>
  lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v];

export function PanelFiltera({ filteri, opcije, onPromena }: PanelProps) {
  return (
    <div>
      {opcije.velicine.length > 0 && (
        <Blok naslov="Veličina">
          <div className="flex flex-wrap gap-1.5">
            {opcije.velicine.map((v) => {
              const izabrana = filteri.velicine.includes(v);
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={izabrana}
                  onClick={() => onPromena({ velicine: ukljuciIliIskljuci(filteri.velicine, v) })}
                  className={`h-11 min-w-11 rounded-xl border-[1.5px] px-2.5 text-sm font-bold transition ${
                    izabrana ? "border-carbon bg-carbon text-snow" : "border-carbon/20 hover:border-carbon"
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </Blok>
      )}

      {opcije.boje.length > 0 && (
        <Blok naslov="Boja">
          <div className="flex flex-wrap gap-1.5">
            {opcije.boje.map((b) => {
              const izabrana = filteri.boje.includes(b.vrednost);
              return (
                <button
                  key={b.vrednost}
                  type="button"
                  aria-pressed={izabrana}
                  onClick={() => onPromena({ boje: ukljuciIliIskljuci(filteri.boje, b.vrednost) })}
                  className={`flex h-11 items-center gap-2 rounded-full border-[1.5px] pl-2 pr-3.5 text-sm font-bold transition ${
                    izabrana ? "border-carbon bg-carbon text-snow" : "border-carbon/20 hover:border-carbon"
                  }`}
                >
                  <span aria-hidden className="size-6 rounded-full border border-carbon/20" style={{ backgroundColor: b.hex }} />
                  {b.naziv}
                </button>
              );
            })}
          </div>
        </Blok>
      )}

      {opcije.cena && (
        <Blok naslov="Cena (RSD)">
          {/* key: polja se vraćaju na vrednost iz URL-a kad se filter ukloni ili se klikne Nazad */}
          <CenaFilter
            key={`${filteri.cenaOd ?? ""}-${filteri.cenaDo ?? ""}`}
            filteri={filteri}
            raspon={opcije.cena}
            onPromena={onPromena}
          />
        </Blok>
      )}
    </div>
  );
}

type CenaProps = Pick<PanelProps, "filteri" | "onPromena"> & { raspon: { min: number; max: number } };

function CenaFilter({ filteri, raspon, onPromena }: CenaProps) {
  function primeni(forma: HTMLFormElement) {
    const procitaj = (ime: string) => {
      const cifre = String(new FormData(forma).get(ime) ?? "").replace(/\D/g, "").slice(0, 7);
      return cifre ? Number(cifre) : undefined;
    };
    let cenaOd = procitaj("cenaOd");
    let cenaDo = procitaj("cenaDo");
    if (cenaOd !== undefined && cenaDo !== undefined && cenaOd > cenaDo) [cenaOd, cenaDo] = [cenaDo, cenaOd];
    if (cenaOd !== filteri.cenaOd || cenaDo !== filteri.cenaDo) onPromena({ cenaOd, cenaDo });
  }

  // Primenjuje se na Enter ili kad se izađe iz oba polja (prelazak sa „Od“ na „Do“ još ne traži).
  return (
    <form
      className="grid grid-cols-2 gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        primeni(e.currentTarget);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) primeni(e.currentTarget);
      }}
    >
      <Input
        label="Od"
        name="cenaOd"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={filteri.cenaOd}
        placeholder={String(raspon.min)}
        className="min-w-0 [&_input]:w-full"
      />
      <Input
        label="Do"
        name="cenaDo"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={filteri.cenaDo}
        placeholder={String(raspon.max)}
        className="min-w-0 [&_input]:w-full"
      />
      <button type="submit" className="sr-only">
        Primeni cenu
      </button>
    </form>
  );
}
