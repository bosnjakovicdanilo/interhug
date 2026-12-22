"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAKS_PRETRAGA } from "@/lib/pretraga";
import { ListaPredloga, type Predlozi } from "./ListaPredloga";

const CEKANJE = 250; // ms od poslednjeg slova do upita
const NAJMANJE_SLOVA = 2;
const BROJ_PREDLOGA = 5;

// Pretraga u headeru sa predlozima dok kucaš (zadatak 16).
// Strelice biraju predlog, Enter ga otvara, a Enter bez izbora vodi na sve rezultate.
export function PoljePretrage({ onZatvori }: { onZatvori: () => void }) {
  const router = useRouter();
  const [unos, setUnos] = useState("");
  const [predlozi, setPredlozi] = useState<Predlozi | null>(null);
  const [izabran, setIzabran] = useState(-1);
  const tajmer = useRef<number>(undefined);
  const zahtev = useRef<AbortController>(undefined);

  const prekini = () => {
    window.clearTimeout(tajmer.current);
    zahtev.current?.abort();
  };
  useEffect(() => prekini, []);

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
      onZatvori();
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && lista.length) {
      e.preventDefault();
      const pomak = e.key === "ArrowDown" ? 1 : -1;
      // -1 je samo polje, pa se sa kraja liste vraća na ono što je ukucano
      setIzabran((i) => ((i + 1 + pomak + lista.length + 1) % (lista.length + 1)) - 1);
    } else if (e.key === "Enter" && lista[izabran]) {
      e.preventDefault();
      router.push(`/proizvodi/${lista[izabran].slug}`);
      onZatvori();
    }
  }

  const otvoreno = predlozi !== null;

  return (
    <div className="absolute inset-x-0 top-full border-b border-carbon/15 bg-paper shadow-lg shadow-carbon/10">
      <div className="mx-auto max-h-[calc(100dvh-var(--visina-headera))] max-w-2xl overflow-y-auto px-4 py-5">
        <Form
          action="/pretraga"
          role="search"
          onSubmit={(e) => {
            if (!unos.trim()) e.preventDefault();
            else onZatvori();
          }}
        >
          <input
            name="q"
            type="search"
            autoFocus
            autoComplete="off"
            maxLength={MAKS_PRETRAGA}
            value={unos}
            onChange={(e) => promeni(e.target.value)}
            onKeyDown={naTaster}
            placeholder="Šta danas grliš?"
            aria-label="Pretraži proizvode"
            role="combobox"
            aria-expanded={otvoreno}
            aria-controls="predlozi-pretrage"
            aria-autocomplete="list"
            aria-activedescendant={izabran >= 0 ? `predlog-${izabran}` : undefined}
            className="h-14 w-full rounded-full border-[1.5px] border-carbon bg-snow px-6 text-center text-lg font-bold outline-none focus:border-wine placeholder:text-carbon/70"
          />
        </Form>

        <ListaPredloga predlozi={predlozi} izabran={izabran} onZatvori={onZatvori} />
      </div>
    </div>
  );
}
