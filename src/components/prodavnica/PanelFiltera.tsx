"use client";

import type { ComponentProps, ReactNode } from "react";
import { opisCene, RASPONI_CENA, type OpcijeFiltera, type StanjeFiltera } from "@/lib/prodavnica";

type PanelProps = {
  filteri: StanjeFiltera;
  opcije: OpcijeFiltera;
  onPromena: (izmena: Partial<StanjeFiltera>) => void;
};

function Blok({ naslov, children }: { naslov: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={naslov} className="text-center">
      <p className="mb-3 font-bold">{naslov}</p>
      <div className="flex flex-wrap justify-center gap-1.5 xl:gap-1">{children}</div>
    </div>
  );
}

function Izbor({ izabran, className = "", ...props }: ComponentProps<"button"> & { izabran: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={izabran}
      className={`flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border-[1.5px] px-3 text-sm xl:px-2.5 font-bold transition ${
        izabran ? "border-carbon bg-carbon text-snow" : "border-carbon/20 hover:border-carbon"
      } ${className}`}
      {...props}
    />
  );
}

const ukljuciIliIskljuci = (lista: string[], v: string) =>
  lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v];

export function PanelFiltera({ filteri, opcije, onPromena }: PanelProps) {
  return (
    <div className="flex flex-col gap-7 py-6 lg:gap-5 xl:flex-row xl:justify-between xl:gap-5">
      {opcije.boje.length > 0 && (
        <Blok naslov="Boja">
          {opcije.boje.map((b) => (
            <Izbor
              key={b.vrednost}
              izabran={filteri.boje.includes(b.vrednost)}
              onClick={() => onPromena({ boje: ukljuciIliIskljuci(filteri.boje, b.vrednost) })}
            >
              <span aria-hidden className="size-5 rounded-full border border-carbon/25" style={{ backgroundColor: b.hex }} />
              {b.naziv}
            </Izbor>
          ))}
        </Blok>
      )}

      {opcije.velicine.length > 0 && (
        <Blok naslov="Veličina">
          {opcije.velicine.map((v) => (
            <Izbor
              key={v}
              izabran={filteri.velicine.includes(v)}
              onClick={() => onPromena({ velicine: ukljuciIliIskljuci(filteri.velicine, v) })}
            >
              {v}
            </Izbor>
          ))}
        </Blok>
      )}

      {opcije.cena && (
        <Blok naslov="Cena u RSD">
          <CenaFilter filteri={filteri} raspon={opcije.cena} onPromena={onPromena} />
        </Blok>
      )}
    </div>
  );
}

type CenaProps = Pick<PanelProps, "filteri" | "onPromena"> & { raspon: { min: number; max: number } };

function CenaFilter({ filteri, raspon, onPromena }: CenaProps) {
  const { cenaOd, cenaDo } = filteri;
  const jeIzabran = (r: { cenaOd?: number; cenaDo?: number }) => r.cenaOd === cenaOd && r.cenaDo === cenaDo;
  const imaCenu = cenaOd !== undefined || cenaDo !== undefined;

  // Raspon u kome nema nijednog proizvoda se ne nudi, osim ako je već izabran.
  const ponudjeni = RASPONI_CENA.filter(
    (r) => jeIzabran(r) || ((r.cenaDo ?? Infinity) >= raspon.min && (r.cenaOd ?? 0) <= raspon.max),
  );

  return (
    <>
      {ponudjeni.map((r) => (
        <Izbor
          key={r.naziv}
          izabran={jeIzabran(r)}
          onClick={() => onPromena(jeIzabran(r) ? { cenaOd: undefined, cenaDo: undefined } : { cenaOd: r.cenaOd, cenaDo: r.cenaDo })}
        >
          {r.naziv}
        </Izbor>
      ))}
      {/* Drugačija cena iz linka, npr. ?cenaDo=2000 */}
      {imaCenu && !RASPONI_CENA.some(jeIzabran) && (
        <Izbor izabran onClick={() => onPromena({ cenaOd: undefined, cenaDo: undefined })}>
          {opisCene(filteri)}
        </Izbor>
      )}
    </>
  );
}
