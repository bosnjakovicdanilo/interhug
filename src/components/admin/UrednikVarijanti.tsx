"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RiDeleteBinLine } from "@remixicon/react";
import { Button, Select } from "@/components/ui";
import { adminApi, porukaGreske } from "./api";
import type { Boja } from "./FormaProizvoda";

type Varijanta = { id: string; sku: string; velicina: string; boja: string; zaliha: number };

type Props = {
  proizvodId: string;
  boje: Boja[];
  velicine: readonly string[]; // sve moguće veličine, redom
  varijante: Varijanta[];
};

const ODECA = ["XS", "S", "M", "L", "XL", "2XL"];

function RedVarijante({ v, onGreska }: { v: Varijanta; onGreska: (t: string) => void }) {
  const router = useRouter();
  const [zaliha, setZaliha] = useState(String(v.zaliha));
  const [radi, setRadi] = useState(false);
  const izmenjeno = zaliha !== String(v.zaliha);

  async function sacuvaj() {
    setRadi(true);
    try {
      await adminApi(`/api/admin/variants/${v.id}`, "PATCH", { zaliha: Number(zaliha) });
      router.refresh();
    } catch (g) {
      onGreska(porukaGreske(g));
    }
    setRadi(false);
  }

  async function obrisi() {
    if (!confirm(`Obrisati varijantu ${v.velicina} / ${v.boja}?`)) return;
    setRadi(true);
    try {
      await adminApi(`/api/admin/variants/${v.id}`, "DELETE");
      router.refresh();
    } catch (g) {
      onGreska(porukaGreske(g));
      setRadi(false);
    }
  }

  return (
    <tr className="border-t border-carbon/10">
      <td className="py-2 pr-3 font-bold">{v.velicina}</td>
      <td className="hidden py-2 pr-3 font-mono text-xs text-carbon/60 sm:table-cell">{v.sku}</td>
      <td className="py-2 pr-3">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (izmenjeno) sacuvaj();
          }}
        >
          <input
            type="number"
            min={0}
            value={zaliha}
            onChange={(e) => setZaliha(e.target.value)}
            aria-label={`Zaliha za ${v.velicina} / ${v.boja}`}
            className={`w-20 rounded-lg border-[1.5px] bg-snow px-2 py-1.5 font-bold outline-none focus:border-wine ${
              v.zaliha === 0 ? "border-crimson/50 text-crimson" : "border-carbon/15"
            }`}
          />
          {izmenjeno && (
            <button type="submit" disabled={radi} className="rounded-lg bg-wine px-3 py-1.5 text-xs font-bold text-snow">
              Sačuvaj
            </button>
          )}
        </form>
      </td>
      <td className="py-2 text-right">
        <button
          type="button"
          onClick={obrisi}
          disabled={radi}
          aria-label={`Obriši varijantu ${v.velicina} / ${v.boja}`}
          className="grid size-9 place-items-center rounded-full text-carbon/60 hover:bg-crimson/10 hover:text-crimson"
        >
          <RiDeleteBinLine className="size-4" />
        </button>
      </td>
    </tr>
  );
}

export function UrednikVarijanti({ proizvodId, boje, velicine, varijante }: Props) {
  const router = useRouter();
  const [velicina, setVelicina] = useState("");
  const [boja, setBoja] = useState(boje[0]?.naziv ?? "");
  const [zaliha, setZaliha] = useState("10");
  const [radi, setRadi] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  const postoji = (vel: string, b: string) => varijante.some((v) => v.velicina === vel && v.boja === b);

  async function dodaj(spisak: string[]) {
    setRadi(true);
    setGreska(null);
    try {
      for (const vel of spisak) {
        await adminApi(`/api/admin/products/${proizvodId}/variants`, "POST", { velicina: vel, boja, zaliha: Number(zaliha) });
      }
      setVelicina("");
      router.refresh();
    } catch (g) {
      setGreska(porukaGreske(g));
      router.refresh();
    }
    setRadi(false);
  }

  const nedostajuOdeca = ODECA.filter((vel) => !postoji(vel, boja));
  const ukupno = varijante.reduce((s, v) => s + v.zaliha, 0);

  return (
    <section className="rounded-2xl bg-snow p-5 sm:p-6">
      <h2 className="text-lg font-black uppercase">Varijante i zalihe</h2>
      <p className="mt-1 text-sm text-carbon/60">
        Svaka kombinacija veličine i boje je jedna varijanta. Ukupno na stanju: <b className="text-carbon">{ukupno} kom</b>.
      </p>

      {greska && (
        <p role="alert" className="mt-4 rounded-xl bg-crimson/10 px-4 py-3 text-sm font-bold text-wine">
          {greska}
        </p>
      )}

      {boje.map((b) => {
        const redovi = varijante.filter((v) => v.boja === b.naziv);
        return (
          <div key={b.naziv} className="mt-5">
            <h3 className="flex items-center gap-2 font-bold">
              <span className="size-4 rounded-full border border-carbon/20" style={{ backgroundColor: b.hex }} aria-hidden />
              {b.naziv}
              <span className="text-sm font-medium text-carbon/60">· {redovi.length} var.</span>
            </h3>
            {redovi.length === 0 ? (
              <p className="mt-2 text-sm text-carbon/60">Još nema varijanti u ovoj boji.</p>
            ) : (
              <table className="mt-2 w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Veličina</th>
                    <th>SKU</th>
                    <th>Zaliha</th>
                    <th>Akcije</th>
                  </tr>
                </thead>
                <tbody>
                  {redovi.map((v) => (
                    <RedVarijante key={`${v.id}-${v.zaliha}`} v={v} onGreska={setGreska} />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}

      {boje.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 border-t border-carbon/10 pt-5">
          <h3 className="font-bold">Dodaj varijantu</h3>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px_auto] sm:items-end">
            <Select label="Boja" value={boja} onChange={(e) => setBoja(e.target.value)} opcije={boje.map((b) => ({ vrednost: b.naziv, naziv: b.naziv }))} />
            <Select
              label="Veličina"
              value={velicina}
              onChange={(e) => setVelicina(e.target.value)}
              prazno="Izaberi"
              opcije={velicine.filter((vel) => !postoji(vel, boja)).map((vel) => ({ vrednost: vel, naziv: vel }))}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nova-zaliha" className="text-sm font-bold">
                Zaliha
              </label>
              <input
                id="nova-zaliha"
                type="number"
                min={0}
                value={zaliha}
                onChange={(e) => setZaliha(e.target.value)}
                className="rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-3 font-medium outline-none focus:border-wine"
              />
            </div>
            <Button onClick={() => dodaj([velicina])} disabled={radi || !velicina || !boja}>
              Dodaj
            </Button>
          </div>
          {nedostajuOdeca.length > 0 && (
            <div>
              <Button varijanta="secondary" velicina="sm" disabled={radi || !boja} onClick={() => dodaj(nedostajuOdeca)}>
                Dodaj sve veličine odeće ({nedostajuOdeca.join(", ")}) u boji {boja}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
