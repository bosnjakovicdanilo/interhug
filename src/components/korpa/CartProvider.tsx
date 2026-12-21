"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

// Korpa (zadatak 19). Čuva se u localStorage, i za gosta i za prijavljenog korisnika.
// Cene i zalihe se osvežavaju sa servera (/api/korpa/provera) kad se otvori korpa;
// porudžbina (zadatak 21) ih ionako ponovo proverava.
//
// Upotreba (npr. na stranici proizvoda, zadatak 17):
//   const { dodaj } = useKorpa();
//   dodaj({ varijantaId, proizvodSlug, naziv, slika, velicina, boja, cena, zaliha }, 1);

export const MAKS_KOLICINA = 10;

export type StavkaKorpe = {
  varijantaId: string;
  proizvodSlug: string;
  naziv: string;
  slika: string | null;
  velicina: string;
  boja: string;
  cena: number;
  kolicina: number;
  maksKolicina?: number; // poslednja poznata granica (zaliha, najviše 10)
  dostupno?: boolean; // false: proizvod se više ne prodaje ili ga nema na stanju
};

export type NovaStavka = Omit<StavkaKorpe, "kolicina" | "maksKolicina" | "dostupno"> & { zaliha?: number };

// Napomena posle provere sa servera, po varijanti.
export type Napomena = "cena" | "zaliha" | "nedostupno";

type ProveraSaServera = {
  varijantaId: string;
  dostupno: boolean;
  maksKolicina: number;
  kolicina: number;
  cena: number | null;
  naziv: string | null;
  proizvodSlug: string | null;
  slika: string | null;
  velicina: string | null;
  boja: string | null;
};

// ---------- localStorage prodavnica ----------

const KLJUC = "interhug-korpa";
const VERZIJA = 1;
const PRAZNO: StavkaKorpe[] = [];

let kesSirovo: string | null = null;
let kes: StavkaKorpe[] = PRAZNO;
const slusaoci = new Set<() => void>();

function jeStavka(s: unknown): s is StavkaKorpe {
  const x = s as StavkaKorpe;
  return (
    !!x &&
    typeof x.varijantaId === "string" &&
    typeof x.proizvodSlug === "string" &&
    typeof x.naziv === "string" &&
    typeof x.velicina === "string" &&
    typeof x.boja === "string" &&
    typeof x.cena === "number" &&
    Number.isInteger(x.kolicina) &&
    x.kolicina > 0
  );
}

function procitaj(): StavkaKorpe[] {
  let sirovo: string | null = null;
  try {
    sirovo = localStorage.getItem(KLJUC);
  } catch {
    return PRAZNO;
  }
  if (sirovo === kesSirovo) return kes;
  kesSirovo = sirovo;
  try {
    const p = sirovo ? JSON.parse(sirovo) : null;
    kes = p?.v === VERZIJA && Array.isArray(p.stavke) ? p.stavke.filter(jeStavka) : PRAZNO;
  } catch {
    kes = PRAZNO;
  }
  return kes;
}

function upisi(stavke: StavkaKorpe[]) {
  try {
    localStorage.setItem(KLJUC, JSON.stringify({ v: VERZIJA, stavke }));
  } catch {
    // Pun ili blokiran localStorage: korpa radi do osvežavanja stranice.
    kesSirovo = null;
    kes = stavke;
  }
  slusaoci.forEach((f) => f());
}

function pretplati(f: () => void) {
  slusaoci.add(f);
  // Izmena u drugom tabu
  const naStorage = (e: StorageEvent) => {
    if (e.key === KLJUC || e.key === null) f();
  };
  window.addEventListener("storage", naStorage);
  return () => {
    slusaoci.delete(f);
    window.removeEventListener("storage", naStorage);
  };
}

// Na serveru i pri hidrataciji korpa još nije učitana (null), pa brojač ostaje prazan.
const naServeru = () => null;

// ---------- Kontekst ----------

type KorpaKontekst = {
  stavke: StavkaKorpe[];
  ucitano: boolean;
  brojStavki: number; // ukupno komada
  ukupno: number; // samo dostupne stavke
  napomene: Record<string, Napomena>;
  proverava: boolean;
  dodaj: (stavka: NovaStavka, kolicina?: number) => void;
  promeniKolicinu: (varijantaId: string, kolicina: number) => void;
  ukloni: (varijantaId: string) => void;
  isprazni: () => void;
  osvezi: () => Promise<void>;
  otvorena: boolean;
  otvori: () => void;
  zatvori: () => void;
};

const Kontekst = createContext<KorpaKontekst | null>(null);

function granica(s: Pick<StavkaKorpe, "maksKolicina">) {
  return Math.min(s.maksKolicina ?? MAKS_KOLICINA, MAKS_KOLICINA);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const sacuvano = useSyncExternalStore(pretplati, procitaj, naServeru);
  const stavke = sacuvano ?? PRAZNO;
  const [napomene, setNapomene] = useState<Record<string, Napomena>>({});
  const [proverava, setProverava] = useState(false);
  const [otvorena, setOtvorena] = useState(false);

  const dodaj = useCallback((nova: NovaStavka, kolicina = 1) => {
    const { zaliha, ...podaci } = nova;
    const trenutne = procitaj();
    const postojeca = trenutne.find((s) => s.varijantaId === nova.varijantaId);
    const maks = Math.min(zaliha ?? postojeca?.maksKolicina ?? MAKS_KOLICINA, MAKS_KOLICINA);
    const ukupnoKomada = Math.min((postojeca?.kolicina ?? 0) + kolicina, maks);
    if (ukupnoKomada < 1) return;
    const stavka: StavkaKorpe = { ...podaci, kolicina: ukupnoKomada, maksKolicina: maks, dostupno: true };
    upisi(
      postojeca
        ? trenutne.map((s) => (s.varijantaId === nova.varijantaId ? stavka : s))
        : [...trenutne, stavka],
    );
    setOtvorena(true);
  }, []);

  const promeniKolicinu = useCallback((varijantaId: string, kolicina: number) => {
    const trenutne = procitaj();
    upisi(
      trenutne.flatMap((s) => {
        if (s.varijantaId !== varijantaId) return [s];
        const k = Math.min(Math.floor(kolicina), granica(s));
        return k < 1 ? [] : [{ ...s, kolicina: k }];
      }),
    );
    setNapomene((n) => {
      if (n[varijantaId] !== "zaliha") return n;
      const ostale = { ...n };
      delete ostale[varijantaId];
      return ostale;
    });
  }, []);

  const ukloni = useCallback((varijantaId: string) => {
    upisi(procitaj().filter((s) => s.varijantaId !== varijantaId));
  }, []);

  const isprazni = useCallback(() => upisi([]), []);

  // Usklađuje korpu sa trenutnim cenama i zalihama u bazi.
  const osvezi = useCallback(async () => {
    const trenutne = procitaj();
    if (!trenutne.length) return;
    setProverava(true);
    try {
      const odgovor = await fetch("/api/korpa/provera", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stavke: trenutne.map(({ varijantaId, kolicina }) => ({ varijantaId, kolicina })) }),
      });
      if (!odgovor.ok) return;
      const { data } = (await odgovor.json()) as { data: { stavke: ProveraSaServera[] } };
      const poId = new Map(data.stavke.map((p) => [p.varijantaId, p]));
      const nove: Record<string, Napomena> = {};

      // Između slanja i odgovora korisnik je možda menjao korpu, pa se radi nad najnovijim stanjem.
      const azurirane = procitaj().map((s) => {
        const p = poId.get(s.varijantaId);
        if (!p) return s;
        if (!p.dostupno) {
          nove[s.varijantaId] = "nedostupno";
          return { ...s, dostupno: false, maksKolicina: 0 };
        }
        const stavka: StavkaKorpe = {
          ...s,
          naziv: p.naziv ?? s.naziv,
          proizvodSlug: p.proizvodSlug ?? s.proizvodSlug,
          slika: p.slika ?? s.slika,
          velicina: p.velicina ?? s.velicina,
          boja: p.boja ?? s.boja,
          cena: p.cena ?? s.cena,
          maksKolicina: p.maksKolicina,
          kolicina: Math.min(s.kolicina, p.maksKolicina),
          dostupno: true,
        };
        if (stavka.kolicina < s.kolicina) nove[s.varijantaId] = "zaliha";
        else if (p.cena !== null && p.cena !== s.cena) nove[s.varijantaId] = "cena";
        return stavka;
      });
      upisi(azurirane);
      setNapomene(nove);
    } catch {
      // Bez mreže korpa ostaje kakva jeste.
    } finally {
      setProverava(false);
    }
  }, []);

  const otvori = useCallback(() => setOtvorena(true), []);
  const zatvori = useCallback(() => setOtvorena(false), []);

  const vrednost = useMemo<KorpaKontekst>(() => {
    const dostupne = stavke.filter((s) => s.dostupno !== false);
    return {
      stavke,
      ucitano: sacuvano !== null,
      brojStavki: dostupne.reduce((z, s) => z + s.kolicina, 0),
      ukupno: dostupne.reduce((z, s) => z + s.cena * s.kolicina, 0),
      napomene,
      proverava,
      dodaj,
      promeniKolicinu,
      ukloni,
      isprazni,
      osvezi,
      otvorena,
      otvori,
      zatvori,
    };
  }, [stavke, sacuvano, napomene, proverava, dodaj, promeniKolicinu, ukloni, isprazni, osvezi, otvorena, otvori, zatvori]);

  return <Kontekst.Provider value={vrednost}>{children}</Kontekst.Provider>;
}

export function useKorpa() {
  const k = useContext(Kontekst);
  if (!k) throw new Error("useKorpa mora da se koristi unutar <CartProvider>.");
  return k;
}

export function maksZaStavku(s: StavkaKorpe) {
  return s.dostupno === false ? 0 : granica(s);
}
