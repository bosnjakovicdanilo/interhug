"use client";

// Lista želja (zadatak 24). Lista je u bazi i vezana za nalog, pa je ista na telefonu i računaru.
// Gost koji klikne srce ide na prijavu, a proizvod se doda na listu čim se prijavi.
//
// Upotreba u bilo kojoj klijentskoj komponenti:
//   const { ima, prebaci } = useListaZelja();
//   ima("tee-01-ja-u-sebi"); prebaci("tee-01-ja-u-sebi");
// Za gotovo dugme sa srcem koristi <DugmeListaZelja slug="..." />.

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import type { StavkaNaListi } from "@/lib/listaZelja";

export type StavkaListe = Omit<StavkaNaListi, "datumDodavanja"> & { datumDodavanja: string };

// Proizvod koji je gost hteo da sačuva pre prijave.
const POSLE_PRIJAVE = "interhug-zelja-posle-prijave";

type Stanje = { korisnikId: string; stavke: StavkaListe[] };

type ListaKontekst = {
  stavke: StavkaListe[];
  ucitano: boolean; // za gosta odmah true (lista je prazna)
  prijavljen: boolean;
  broj: number;
  ima: (slug: string) => boolean;
  prebaci: (slug: string) => void;
  ukloni: (slug: string) => void;
  greska: string | null;
};

const Kontekst = createContext<ListaKontekst | null>(null);

async function ucitaj(): Promise<StavkaListe[]> {
  const r = await fetch("/api/lista-zelja", { cache: "no-store" });
  if (!r.ok) throw new Error(`Lista želja: ${r.status}`);
  return ((await r.json()) as { data: StavkaListe[] }).data;
}

export function ListaZeljaProvider({ children }: { children: ReactNode }) {
  const { status, korisnik } = useAuth();
  const korisnikId = korisnik?.id ?? null;
  const router = useRouter();
  const [stanje, setStanje] = useState<Stanje | null>(null);
  // Slugovi dodati ili uklonjeni pre nego što server odgovori (da srce reaguje odmah).
  const [naCekanju, setNaCekanju] = useState<Record<string, boolean>>({});
  const [greska, setGreska] = useState<string | null>(null);

  // Učitavanje posle prijave (i dodavanje proizvoda koji je gost hteo da sačuva).
  useEffect(() => {
    if (!korisnikId) return;
    let prekinuto = false;
    (async () => {
      const slug = sessionStorage.getItem(POSLE_PRIJAVE);
      if (slug) {
        sessionStorage.removeItem(POSLE_PRIJAVE);
        await fetch("/api/lista-zelja", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ slug }),
          keepalive: true, // stiže do servera i ako se posle prijave baš tada otvara druga stranica
        }).catch(() => null);
      }
      const stavke = await ucitaj();
      if (!prekinuto) setStanje({ korisnikId, stavke });
    })().catch((g) => console.error(g));
    return () => {
      prekinuto = true;
    };
  }, [korisnikId]);

  // Lista od prethodnog korisnika (npr. posle odjave) se ne prikazuje.
  const stavke = useMemo(() => (stanje && stanje.korisnikId === korisnikId ? stanje.stavke : []), [stanje, korisnikId]);
  const ucitano = status === "gost" || (!!korisnikId && stanje?.korisnikId === korisnikId);

  const ima = useCallback(
    (slug: string) => (slug in naCekanju ? naCekanju[slug] : stavke.some((s) => s.slug === slug)),
    [naCekanju, stavke],
  );

  const promeni = useCallback(
    async (slug: string, dodaj: boolean) => {
      if (!korisnikId) {
        if (!dodaj) return;
        try {
          sessionStorage.setItem(POSLE_PRIJAVE, slug);
        } catch {
          // bez sessionStorage-a gost posle prijave samo ponovo klikne srce
        }
        const ovde = window.location.pathname + window.location.search;
        router.push(`/prijava?sledeca=${encodeURIComponent(ovde)}`);
        return;
      }
      setGreska(null);
      setNaCekanju((n) => ({ ...n, [slug]: dodaj }));
      try {
        const r = dodaj
          ? await fetch("/api/lista-zelja", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ slug }),
            })
          : await fetch(`/api/lista-zelja/${encodeURIComponent(slug)}`, { method: "DELETE" });
        if (!r.ok && r.status !== 404) {
          const telo = (await r.json().catch(() => ({}))) as { error?: { message?: string } };
          setGreska(telo.error?.message ?? "Sačuvani proizvodi trenutno ne rade. Pokušaj ponovo.");
        }
        setStanje({ korisnikId, stavke: await ucitaj() });
      } catch (g) {
        console.error(g);
        setGreska("Nema veze sa serverom. Pokušaj ponovo.");
      } finally {
        setNaCekanju((n) => {
          const ostali = { ...n };
          delete ostali[slug];
          return ostali;
        });
      }
    },
    [korisnikId, router],
  );

  const prebaci = useCallback((slug: string) => void promeni(slug, !ima(slug)), [promeni, ima]);
  const ukloni = useCallback((slug: string) => void promeni(slug, false), [promeni]);

  const vrednost = useMemo<ListaKontekst>(() => {
    const broj =
      stavke.filter((s) => naCekanju[s.slug] !== false).length +
      Object.entries(naCekanju).filter(([slug, d]) => d && !stavke.some((s) => s.slug === slug)).length;
    return { stavke, ucitano, prijavljen: !!korisnikId, broj, ima, prebaci, ukloni, greska };
  }, [stavke, ucitano, korisnikId, naCekanju, ima, prebaci, ukloni, greska]);

  return <Kontekst.Provider value={vrednost}>{children}</Kontekst.Provider>;
}

export function useListaZelja() {
  const k = useContext(Kontekst);
  if (!k) throw new Error("useListaZelja mora da se koristi unutar <ListaZeljaProvider>.");
  return k;
}
