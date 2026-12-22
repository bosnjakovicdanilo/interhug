"use client";

import { useState, type ReactNode } from "react";
import { MAKS_KOLICINA, useKorpa } from "@/components/korpa/CartProvider";
import { Button, Modal } from "@/components/ui";
import type { BojaProizvoda } from "@/db/schema";
import { formatCena } from "@/lib/format";
import type { RedTabele } from "@/lib/tabela-velicina";
import type { VarijantaProizvoda } from "@/shared/types";
import { IzborBoje } from "./IzborBoje";
import { IzborKolicine } from "./IzborKolicine";
import { IzborVelicine } from "./IzborVelicine";
import { TabelaVelicina } from "./TabelaVelicina";

type IzborProps = {
  proizvod: { slug: string; naziv: string; cena: number; slika: string | null };
  boje: BojaProizvoda[];
  varijante: VarijantaProizvoda[];
  tabela?: RedTabele[];
  srce?: ReactNode; // dugme za listu želja, stoji pored dugmeta za korpu
  zbijeno?: boolean; // manji razmaci, za prozor proizvoda
};

function porukaZalihe(zaliha: number) {
  if (zaliha === 0) return "Rasprodato";
  if (zaliha === 1) return "Još samo 1 na stanju";
  return zaliha <= 5 ? `Još samo ${zaliha} na stanju` : "Na stanju";
}

// Boja, veličina i količina, pa dodavanje u korpu (korpa je zadatak 19).
export function IzborVarijante({ proizvod, boje, varijante, tabela, srce, zbijeno }: IzborProps) {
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

  // U prozoru stoji pored reči „Veličina“, a na celoj stranici ispod dugmadi, sa celim uputstvom.
  const uputstvo = zbijeno ? "" : "Izaberi veličinu da vidiš da li je ima.";
  const stanje = (
    <p role="status" className={`text-sm font-medium ${trebaVelicina || rasprodato ? "text-crimson" : "text-carbon/70"}`}>
      {trebaVelicina
        ? zbijeno
          ? "Izaberi veličinu"
          : "Izaberi veličinu da dodaš u korpu."
        : izabrana
          ? porukaZalihe(izabrana.zaliha)
          : imaNaStanju
            ? uputstvo
            : "Rasprodato"}
    </p>
  );

  return (
    <div className={`flex flex-col ${zbijeno ? "gap-4" : "gap-6"}`}>
      {naziviBoja.length > 1 && <IzborBoje nazivi={naziviBoja} boje={boje} izabrana={boja} onIzbor={izaberiBoju} />}

      {uBoji.length > 0 && (
        <div role="group" aria-label="Veličina">
          <div className={`flex items-baseline justify-between gap-4 ${zbijeno ? "mb-2" : "mb-3"}`}>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <p className="text-sm font-bold uppercase tracking-[0.1em]">
                Veličina
                {uBoji[0].velicina === "UNI" && <span className="font-medium normal-case tracking-normal">: jedna veličina</span>}
              </p>
              {zbijeno && stanje}
            </div>
            {tabela && (
              <button
                type="button"
                onClick={() => setTabelaOtvorena(true)}
                className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-wine"
              >
                Tabela veličina
              </button>
            )}
          </div>
          {uBoji[0].velicina !== "UNI" && (
            <IzborVelicine
              varijante={uBoji}
              zbijeno={zbijeno}
              izabrana={izabrana?.id}
              onIzbor={(v) => {
                setVelicina(v);
                setTrebaVelicina(false);
              }}
            />
          )}
          {!zbijeno && <div className="mt-3">{stanje}</div>}
        </div>
      )}

      <div className="flex gap-2.5">
        <IzborKolicine kolicina={komada} najvise={mozeJos} onPromena={setKolicina} zbijeno={zbijeno} />
        <Button punaSirina className={zbijeno ? "whitespace-nowrap max-sm:px-2 max-sm:text-[13px]" : "max-sm:px-3"} disabled={rasprodato || punaKorpa} onClick={dodajUKorpu}>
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
