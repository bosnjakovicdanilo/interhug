"use client";

import { useState, type FormEvent } from "react";
import type { useKupon } from "./useKupon";

type Kupon = ReturnType<typeof useKupon>;

// Unos koda kupona. Stanje kupona dolazi iz useKupon() roditelja, da i pregled cene koristi isti rezultat.
// Bez <form> elementa, jer na stranici plaćanja stoji unutar forme porudžbine.
export function PoljeKupona({ kupon }: { kupon: Kupon }) {
  const [unos, setUnos] = useState("");

  function primeni(e?: FormEvent) {
    e?.preventDefault();
    if (!unos.trim()) return;
    kupon.primeni(unos);
    setUnos("");
  }

  if (kupon.kod) {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-dashed border-wine/40 bg-paper/50 px-4 py-2.5">
          <span className="min-w-0">
            <span className="block font-mono font-bold">{kupon.kod}</span>
            <span className="block text-sm text-carbon/70" aria-live="polite">
              {kupon.proverava ? "Proveravam…" : kupon.vazi ? kupon.vazi.opis : "Ne važi"}
            </span>
          </span>
          <button type="button" onClick={kupon.ukloni} className="text-sm font-bold text-carbon/60 hover:text-crimson">
            Ukloni
          </button>
        </div>
        {kupon.greska && (
          <p role="alert" className="text-sm font-medium text-crimson">
            {kupon.greska}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="kod-kupona" className="text-sm font-bold">
        Kod kupona
      </label>
      <div className="flex gap-2">
        <input
          id="kod-kupona"
          value={unos}
          onChange={(e) => setUnos(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && primeni(e)}
          maxLength={40}
          autoComplete="off"
          placeholder="npr. DOBRODOSLI10"
          className="min-w-0 flex-1 rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-2.5 font-medium uppercase outline-none transition placeholder:normal-case placeholder:text-carbon/40 focus:border-wine"
        />
        <button
          type="button"
          onClick={() => primeni()}
          disabled={!unos.trim()}
          className="rounded-xl bg-carbon px-4 text-sm font-bold uppercase tracking-wider text-snow transition hover:bg-wine disabled:opacity-40"
        >
          Primeni
        </button>
      </div>
    </div>
  );
}
