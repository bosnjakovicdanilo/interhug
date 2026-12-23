"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RiCloseLine, RiSearchLine } from "@remixicon/react";
import { MAKS_PRETRAGA } from "@/lib/pretraga";
import { ListaPredloga, type Predlozi } from "./ListaPredloga";

const CEKANJE = 250; // ms od poslednjeg slova do upita
const NAJMANJE_SLOVA = 2;
const BROJ_PREDLOGA = 5;

type PoljeProps = {
  otvoreno: boolean;
  onZatvori: (vratiFokus?: boolean) => void;
};

// Pretraga u headeru sa predlozima dok kucaš (zadatak 16). Polje izlazi iz lupe ulevo.
// Strelice biraju predlog, Enter ga otvara, a Enter bez izbora vodi na sve rezultate.
export function PoljePretrage({ otvoreno, onZatvori }: PoljeProps) {
  const router = useRouter();
  const [unos, setUnos] = useState("");
  const [predlozi, setPredlozi] = useState<Predlozi | null>(null);
  const [izabran, setIzabran] = useState(-1);
  const tajmer = useRef<number>(undefined);
  const zahtev = useRef<AbortController>(undefined);
  const omotac = useRef<HTMLDivElement>(null);
  const polje = useRef<HTMLInputElement>(null);

  const prekini = () => {
    window.clearTimeout(tajmer.current);
    zahtev.current?.abort();
  };
  useEffect(() => prekini, []);

  function zatvori(vratiFokus = false) {
    prekini();
    setUnos("");
    setPredlozi(null);
    setIzabran(-1);
    onZatvori(vratiFokus);
  }

  // Klik bilo gde van pretrage je zatvara, pa ne može da se preklopi sa menijem naloga
  useEffect(() => {
    if (!otvoreno) return;
    polje.current?.focus();
    const naKlik = (e: PointerEvent) => {
      if (!omotac.current?.contains(e.target as Node)) onZatvori();
    };
    document.addEventListener("pointerdown", naKlik);
    return () => document.removeEventListener("pointerdown", naKlik);
  }, [otvoreno, onZatvori]);

  async function ucitaj(q: string) {
    const kontroler = new AbortController();
    zahtev.current = kontroler;
    try {
      const odgovor = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=${BROJ_PREDLOGA}`, {
        signal: kontroler.signal,
      });
      if (!odgovor.ok) throw new Error(`Pretraga: ${odgovor.status}`);
      const { data, meta } = await odgovor.json();
      if (kontroler.signal.aborted) return;
      setPredlozi({ q, proizvodi: data, ukupno: meta.total });
      setIzabran(-1);
    } catch {
      // Bez predloga pretraga i dalje radi: Enter vodi na /pretraga.
      if (!kontroler.signal.aborted) setPredlozi(null);
    }
  }

  function promeni(vrednost: string) {
    setUnos(vrednost);
    setIzabran(-1);
    prekini();
    const q = vrednost.trim();
    if (q.length < NAJMANJE_SLOVA) setPredlozi(null);
    else tajmer.current = window.setTimeout(() => ucitaj(q), CEKANJE);
  }

  function naTaster(e: React.KeyboardEvent) {
    const lista = predlozi?.proizvodi ?? [];
    if (e.key === "Escape") {
      e.preventDefault();
      zatvori(true);
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && lista.length) {
      e.preventDefault();
      const pomak = e.key === "ArrowDown" ? 1 : -1;
      // -1 je samo polje, pa se sa kraja liste vraća na ono što je ukucano
      setIzabran((i) => ((i + 1 + pomak + lista.length + 1) % (lista.length + 1)) - 1);
    } else if (e.key === "Enter" && lista[izabran]) {
      e.preventDefault();
      router.push(`/proizvodi/${lista[izabran].slug}`);
      zatvori();
    }
  }

  return (
    <div
      ref={omotac}
      inert={!otvoreno}
      className="absolute inset-x-2.5 top-1/2 -translate-y-1/2 md:left-auto md:right-[calc(3*48px+var(--ivica-headera))] md:w-[min(600px,46vw)]"
    >
      <Form
        action="/pretraga"
        role="search"
        data-otvoreno={otvoreno}
        className="polje-pretrage flex h-12 items-center rounded-full border-2 border-wine bg-white pl-5"
        onSubmit={(e) => {
          if (!unos.trim()) e.preventDefault();
          else zatvori();
        }}
      >
        <input
          ref={polje}
          name="q"
          autoComplete="off"
          maxLength={MAKS_PRETRAGA}
          value={unos}
          onChange={(e) => promeni(e.target.value)}
          onKeyDown={naTaster}
          placeholder="Kome poklanjaš zagrljaj danas?"
          aria-label="Pretraži proizvode"
          role="combobox"
          aria-expanded={predlozi !== null}
          aria-controls="predlozi-pretrage"
          aria-autocomplete="list"
          aria-activedescendant={izabran >= 0 ? `predlog-${izabran}` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-base font-bold outline-none placeholder:font-medium placeholder:text-carbon/60"
        />
        <button type="button" onClick={() => zatvori(true)} aria-label="Zatvori pretragu" className="grid size-10 shrink-0 place-items-center hover:text-crimson">
          <RiCloseLine className="size-5" />
        </button>
        <button type="submit" aria-label="Traži" className="grid size-11 shrink-0 place-items-center text-wine hover:text-crimson">
          <RiSearchLine className="size-6" />
        </button>
      </Form>

      {predlozi && (
        <div className="predlozi-ulaz skrol absolute inset-x-0 top-full mt-4 max-h-[calc(100dvh-var(--visina-headera)-24px)] rounded-2xl border border-carbon/10 bg-list p-3 shadow-xl shadow-carbon/20">
          <ListaPredloga predlozi={predlozi} izabran={izabran} onZatvori={zatvori} />
        </div>
      )}
    </div>
  );
}
