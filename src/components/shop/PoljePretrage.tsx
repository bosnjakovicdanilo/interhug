"use client";

import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ProizvodUListi } from "@/lib/katalog";
import { formatCena } from "@/lib/format";
import { brojProizvoda } from "@/lib/prodavnica";
import { linkPretrage, MAKS_PRETRAGA } from "@/lib/pretraga";

const CEKANJE = 250; // ms od poslednjeg slova do upita
const NAJMANJE_SLOVA = 2;
const BROJ_PREDLOGA = 5;

type Predlozi = { q: string; proizvodi: ProizvodUListi[]; ukupno: number };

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
            className="h-14 w-full rounded-full border-[1.5px] border-carbon bg-snow px-6 text-center text-lg font-bold outline-none focus:border-wine placeholder:text-carbon/60"
          />
        </Form>

        <p role="status" className="sr-only">
          {predlozi && (predlozi.ukupno ? `Pronađeno: ${brojProizvoda(predlozi.ukupno)}` : "Nema rezultata")}
        </p>

        <ul id="predlozi-pretrage" role="listbox" aria-label="Predlozi" hidden={!predlozi?.proizvodi.length} className="mt-3">
          {predlozi?.proizvodi.map((p, i) => (
            <li key={p.id} id={`predlog-${i}`} role="option" aria-selected={i === izabran}>
              <Link
                href={`/proizvodi/${p.slug}`}
                tabIndex={-1}
                onClick={onZatvori}
                className={`flex items-center gap-4 rounded-2xl p-2 hover:bg-paper-dark ${i === izabran ? "bg-paper-dark" : ""}`}
              >
                <span className="relative h-16 w-13 shrink-0 overflow-hidden rounded-xl bg-snow">
                  <Image src={p.slika ?? "/brand/znak-crni.svg"} alt="" fill sizes="52px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{p.naziv}</span>
                  <span className="block text-sm text-carbon/70">{p.kategorija.naziv}</span>
                </span>
                <span className="whitespace-nowrap font-bold">{formatCena(p.cena)}</span>
              </Link>
            </li>
          ))}
        </ul>

        {predlozi && predlozi.ukupno > 0 && (
          <Link
            href={linkPretrage(predlozi.q)}
            onClick={onZatvori}
            className="mt-2 block rounded-2xl px-2 py-3 text-center font-bold text-wine hover:bg-paper-dark"
          >
            Prikaži sve ({brojProizvoda(predlozi.ukupno)})
          </Link>
        )}
        {predlozi?.ukupno === 0 && (
          <p className="px-2 pb-2 pt-5 text-center text-carbon/70">Nema ničega za „{predlozi.q}“. Probaj „duks“ ili „majica“.</p>
        )}
      </div>
    </div>
  );
}
