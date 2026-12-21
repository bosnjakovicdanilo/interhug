"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RiCloseLine } from "@remixicon/react";
import { Button, Select } from "@/components/ui";
import { formatCena } from "@/lib/format";
import { adminApi, porukaGreske } from "./api";

type Kratko = { id: string; sifra: string; naziv: string; cena: number; aktivan: boolean };

type Props = {
  proizvodId: string;
  cena: number;
  svi: Kratko[];
  upsell: string[];
  crossSell: string[];
};

function Lista({
  naslov,
  opis,
  izabrani,
  ponuda,
  onChange,
  upozorenje,
}: {
  naslov: string;
  opis: string;
  izabrani: string[];
  ponuda: Kratko[];
  onChange: (ids: string[]) => void;
  upozorenje?: (p: Kratko) => string | null;
}) {
  const [novi, setNovi] = useState("");
  const poId = new Map(ponuda.map((p) => [p.id, p]));
  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="font-bold">{naslov}</h3>
        <p className="text-sm text-carbon/60">{opis}</p>
      </div>
      {izabrani.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {izabrani.map((id) => {
            const p = poId.get(id);
            if (!p) return null;
            const u = upozorenje?.(p);
            return (
              <li key={id} className="flex items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2 text-sm">
                <span className="min-w-0">
                  <span className="font-bold">{p.sifra}</span> {p.naziv} · {formatCena(p.cena)}
                  {!p.aktivan && <span className="text-carbon/50"> (sakriven)</span>}
                  {u && <span className="block text-xs font-bold text-tangerine">{u}</span>}
                </span>
                <button
                  type="button"
                  aria-label={`Ukloni ${p.naziv}`}
                  onClick={() => onChange(izabrani.filter((x) => x !== id))}
                  className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-paper-dark"
                >
                  <RiCloseLine className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex gap-2">
        <Select
          className="flex-1"
          aria-label={`Dodaj u ${naslov}`}
          value={novi}
          onChange={(e) => setNovi(e.target.value)}
          prazno="Izaberi proizvod"
          opcije={ponuda
            .filter((p) => !izabrani.includes(p.id))
            .map((p) => ({ vrednost: p.id, naziv: `${p.sifra} · ${p.naziv} · ${formatCena(p.cena)}` }))}
        />
        <Button
          varijanta="secondary"
          disabled={!novi}
          onClick={() => {
            onChange([...izabrani, novi]);
            setNovi("");
          }}
        >
          Dodaj
        </Button>
      </div>
    </div>
  );
}

export function UrednikVeza({ proizvodId, cena, svi, upsell: pocetniUpsell, crossSell: pocetniCross }: Props) {
  const router = useRouter();
  const [upsell, setUpsell] = useState(pocetniUpsell);
  const [crossSell, setCrossSell] = useState(pocetniCross);
  const [radi, setRadi] = useState(false);
  const [poruka, setPoruka] = useState<{ tip: "greska" | "uspeh"; tekst: string } | null>(null);

  const ostali = svi.filter((p) => p.id !== proizvodId);
  const izmenjeno = upsell.join() !== pocetniUpsell.join() || crossSell.join() !== pocetniCross.join();

  async function sacuvaj() {
    setRadi(true);
    setPoruka(null);
    try {
      await adminApi(`/api/admin/products/${proizvodId}/links`, "PUT", { upsell, crossSell });
      setPoruka({ tip: "uspeh", tekst: "Povezani proizvodi su sačuvani." });
      router.refresh();
    } catch (g) {
      setPoruka({ tip: "greska", tekst: porukaGreske(g) });
    }
    setRadi(false);
  }

  return (
    <section className="rounded-2xl bg-snow p-5 sm:p-6">
      <h2 className="text-lg font-black uppercase">Povezani proizvodi</h2>
      <p className="mt-1 text-sm text-carbon/60">Prikazuju se na stranici proizvoda i u korpi (zadatak 18).</p>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <Lista
          naslov="Upsell: „Probaj i ovo“"
          opis="Skuplja ili naprednija alternativa ovom proizvodu."
          izabrani={upsell}
          ponuda={ostali}
          onChange={setUpsell}
          upozorenje={(p) => (p.cena <= cena ? "Nije skuplji od ovog proizvoda, pa nije pravi upsell." : null)}
        />
        <Lista
          naslov="Cross-sell: „Uz ovo ide“"
          opis="Proizvod koji dopunjuje ovaj (npr. čarape uz duks)."
          izabrani={crossSell}
          ponuda={ostali}
          onChange={setCrossSell}
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={sacuvaj} disabled={radi || !izmenjeno}>
          {radi ? "Čuvam…" : "Sačuvaj povezane"}
        </Button>
        {poruka && (
          <p role={poruka.tip === "greska" ? "alert" : "status"} className={`text-sm font-bold ${poruka.tip === "greska" ? "text-crimson" : "text-sea-green"}`}>
            {poruka.tekst}
          </p>
        )}
      </div>
    </section>
  );
}
