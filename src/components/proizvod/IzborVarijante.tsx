"use client";

import { useState, type ReactNode } from "react";
import { RiAddLine, RiSubtractLine } from "@remixicon/react";
import { MAKS_KOLICINA, useKorpa } from "@/components/korpa/CartProvider";
import { Button, Modal } from "@/components/ui";
import type { BojaProizvoda } from "@/db/schema";
import { formatCena } from "@/lib/format";
import type { VarijantaProizvoda } from "@/lib/katalog";
import type { RedTabele } from "@/lib/tabela-velicina";
import { TabelaVelicina } from "./TabelaVelicina";

type IzborProps = {
  proizvod: { slug: string; naziv: string; cena: number; slika: string | null };
  boje: BojaProizvoda[];
  varijante: VarijantaProizvoda[];
  tabela?: RedTabele[];
  srce?: ReactNode; // dugme za listu želja, stoji pored dugmeta za korpu
};

const natpis = "text-sm font-bold uppercase tracking-[0.1em]";

function porukaZalihe(zaliha: number) {
  if (zaliha === 0) return "Rasprodato";
  if (zaliha === 1) return "Još samo 1 na stanju";
  return zaliha <= 5 ? `Još samo ${zaliha} na stanju` : "Na stanju";
}

// Boja, veličina i količina, pa dodavanje u korpu (korpa je zadatak 19).
export function IzborVarijante({ proizvod, boje, varijante, tabela, srce }: IzborProps) {
  const { dodaj, stavke } = useKorpa();
  const naziviBoja = [...new Set(varijante.map((v) => v.boja))];
  const zaBoju = (b: string) => varijante.filter((v) => v.boja === b);

  const [boja, setBoja] = useState(
    () => naziviBoja.find((b) => zaBoju(b).some((v) => v.zaliha > 0)) ?? naziviBoja[0] ?? "",
  );
  const [velicina, setVelicina] = useState<string>();
  const [kolicina, setKolicina] = useState(1);
  const [trebaVelicina, setTrebaVelicina] = useState(false);
  const [tabelaOtvorena, setTabelaOtvorena] = useState(false);

  const uBoji = zaBoju(boja);
  const jednaVelicina = uBoji.length === 1;
  const izabrana = jednaVelicina ? uBoji[0] : uBoji.find((v) => v.velicina === velicina);
  const imaNaStanju = varijante.some((v) => v.zaliha > 0);

  const uKorpi = stavke.find((s) => s.varijantaId === izabrana?.id)?.kolicina ?? 0;
  const najvise = izabrana ? Math.min(izabrana.zaliha, MAKS_KOLICINA) : MAKS_KOLICINA;
  const mozeJos = Math.max(0, najvise - uKorpi);
  const komada = Math.min(kolicina, Math.max(1, mozeJos));
  const rasprodato = !imaNaStanju || izabrana?.zaliha === 0;
  const punaKorpa = !rasprodato && mozeJos === 0;

  function izaberiBoju(b: string) {
    setBoja(b);
    if (!zaBoju(b).some((v) => v.velicina === velicina && v.zaliha > 0)) setVelicina(undefined);
  }

  function dodajUKorpu() {
    if (!izabrana) {
      setTrebaVelicina(true);
      return;
    }
    dodaj(
      {
        varijantaId: izabrana.id,
        proizvodSlug: proizvod.slug,
        naziv: proizvod.naziv,
        slika: proizvod.slika,
        velicina: izabrana.velicina,
        boja: izabrana.boja,
        cena: proizvod.cena,
        zaliha: izabrana.zaliha,
      },
      komada,
    );
    setKolicina(1);
  }

  return (
    <div className="flex flex-col gap-6">
      {naziviBoja.length > 1 && (
        <div role="group" aria-label="Boja">
          <p className={`mb-3 ${natpis}`}>
            Boja: <span className="font-medium normal-case tracking-normal">{boja}</span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            {naziviBoja.map((b) => (
              <button
                key={b}
                type="button"
                aria-label={b}
                aria-pressed={b === boja}
                onClick={() => izaberiBoju(b)}
                className={`grid size-11 place-items-center rounded-full border-2 transition ${
                  b === boja ? "border-carbon" : "border-transparent hover:border-carbon/30"
                }`}
              >
                <span
                  className="size-8 rounded-full border border-carbon/20"
                  style={{ backgroundColor: boje.find((x) => x.naziv === b)?.hex }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {uBoji.length > 0 && (
        <div role="group" aria-label="Veličina">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <p className={natpis}>
              Veličina
              {uBoji[0].velicina === "UNI" && <span className="font-medium normal-case tracking-normal">: jedna veličina</span>}
            </p>
            {tabela && (
              <button
                type="button"
                onClick={() => setTabelaOtvorena(true)}
                className="text-sm font-medium underline underline-offset-4 hover:text-wine"
              >
                Tabela veličina
              </button>
            )}
          </div>
          {uBoji[0].velicina !== "UNI" && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {uBoji.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.zaliha === 0}
                  aria-pressed={v.id === izabrana?.id}
                  aria-label={v.zaliha === 0 ? `${v.velicina}, rasprodato` : v.velicina}
                  onClick={() => {
                    setVelicina(v.velicina);
                    setTrebaVelicina(false);
                  }}
                  className={`h-13 rounded-xl border-[1.5px] px-1 font-bold transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
                    v.id === izabrana?.id ? "border-carbon bg-carbon text-snow" : "border-carbon/20 enabled:hover:border-carbon"
                  }`}
                >
                  {v.velicina}
                </button>
              ))}
            </div>
          )}
          <p role="status" className={`mt-3 text-sm font-medium ${trebaVelicina || rasprodato ? "text-crimson" : "text-carbon/70"}`}>
            {trebaVelicina
              ? "Izaberi veličinu da dodaš u korpu."
              : izabrana
                ? porukaZalihe(izabrana.zaliha)
                : imaNaStanju
                  ? "Izaberi veličinu da vidiš da li je ima."
                  : "Rasprodato"}
          </p>
        </div>
      )}

      <div className="flex gap-2.5">
        <div role="group" aria-label="Količina" className="flex shrink-0 items-center rounded-full border-[1.5px] border-carbon">
          <button
            type="button"
            aria-label="Smanji količinu"
            disabled={komada <= 1}
            onClick={() => setKolicina(komada - 1)}
            className="grid size-12 place-items-center rounded-full disabled:opacity-30"
          >
            <RiSubtractLine className="size-4" />
          </button>
          <span aria-live="polite" className="w-6 text-center font-bold tabular-nums">
            {komada}
          </span>
          <button
            type="button"
            aria-label="Povećaj količinu"
            disabled={komada >= mozeJos}
            onClick={() => setKolicina(komada + 1)}
            className="grid size-12 place-items-center rounded-full disabled:opacity-30"
          >
            <RiAddLine className="size-4" />
          </button>
        </div>
        <Button punaSirina className="max-sm:px-3" disabled={rasprodato || punaKorpa} onClick={dodajUKorpu}>
          {rasprodato ? (
            "Rasprodato"
          ) : (
            <>
              Dodaj u korpu
              <span className="hidden xl:inline">· {formatCena(proizvod.cena * komada)}</span>
            </>
          )}
        </Button>
        {srce}
      </div>
      {punaKorpa && (
        <p role="status" className="-mt-3 text-sm font-medium text-carbon/70">
          U korpi je već najveća količina za ovaj izbor.
        </p>
      )}

      {tabela && (
        <Modal otvoren={tabelaOtvorena} onClose={() => setTabelaOtvorena(false)} naslov="Tabela veličina">
          <TabelaVelicina redovi={tabela} izabrana={izabrana?.velicina} />
        </Modal>
      )}
    </div>
  );
}
