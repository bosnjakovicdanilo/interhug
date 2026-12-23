"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ProizvodURedu } from "@/lib/prodavnica";

type Kontekst = {
  lista: ProizvodURedu[]; // proizvodi sa stranice ispod prozora, istim redom i sa istim filterima
  svi: ProizvodURedu[]; // cela ponuda, kad proizvod nije otvoren iz liste
  ispod: string | null; // stranica preko koje je otvoren prozor
  postavi: (izmena: Partial<Pick<Kontekst, "lista" | "svi" | "ispod">>) => void;
};

const Listanje = createContext<Kontekst | null>(null);

export const jeProizvod = (putanja: string) => putanja.startsWith("/proizvodi/");

function PratiStranicu({ postavi }: Pick<Kontekst, "postavi">) {
  const putanja = usePathname();
  const upit = useSearchParams().toString(); // filteri prodavnice ostaju i posle povratka
  useEffect(() => {
    if (!jeProizvod(putanja)) postavi({ ispod: upit ? `${putanja}?${upit}` : putanja });
  }, [putanja, upit, postavi]);
  return null;
}

// Pamti kojim redom se proizvodi listaju u prozoru i na koju stranicu se posetilac vraća.
export function ListanjeProizvoda({ children }: { children: ReactNode }) {
  const [stanje, setStanje] = useState<Omit<Kontekst, "postavi">>({ lista: [], svi: [], ispod: null });
  const postavi = useCallback<Kontekst["postavi"]>((izmena) => setStanje((s) => ({ ...s, ...izmena })), []);
  const vrednost = useMemo<Kontekst>(() => ({ ...stanje, postavi }), [stanje, postavi]);
  return (
    <Listanje.Provider value={vrednost}>
      <Suspense fallback={null}>
        <PratiStranicu postavi={postavi} />
      </Suspense>
      {children}
    </Listanje.Provider>
  );
}

export function useListanje() {
  const k = useContext(Listanje);
  if (!k) throw new Error("useListanje mora da se koristi unutar <ListanjeProizvoda>.");
  return k;
}

// Dok je proizvod otvoren, posetilac je i dalje na stranici sa koje ga je otvorio (npr. u kolekcijama).
export function useStranicaIspod(putanja: string) {
  const ispod = useContext(Listanje)?.ispod;
  return jeProizvod(putanja) && ispod ? ispod.split("?")[0] : putanja;
}

// Stoji na stranici sa listom proizvoda (vrsta „lista“) i uz sam proizvod (vrsta „svi“).
export function RedosledListanja({ proizvodi, vrsta = "lista" }: { proizvodi: ProizvodURedu[]; vrsta?: "lista" | "svi" }) {
  const { postavi } = useListanje();
  useEffect(() => {
    postavi({ [vrsta]: proizvodi });
    if (vrsta === "lista") return () => postavi({ lista: [] });
  }, [postavi, proizvodi, vrsta]);
  return null;
}

// Prethodni i sledeći proizvod. Posle poslednjeg ide prvi, pa mogu da se obiđu svi.
export function useSusedi(slug: string) {
  const { lista, svi } = useListanje();
  const red = lista.some((p) => p.slug === slug) ? lista : svi;
  const i = red.findIndex((p) => p.slug === slug);
  if (i < 0 || red.length < 2) return null;
  return {
    prethodni: red[(i - 1 + red.length) % red.length],
    sledeci: red[(i + 1) % red.length],
    redni: i + 1,
    ukupno: red.length,
  };
}

// Linkovi iz prozora zamenjuju adresu umesto da dodaju novu, pa „nazad“ uvek zatvara prozor.
export const UProzoru = createContext(false);
