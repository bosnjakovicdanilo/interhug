"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useKorpa } from "./CartProvider";

// Kupon u korpi (zadatak 23). Kod se čuva u localStorage-u da ostane i na stranici plaćanja,
// a server ga proverava za trenutnu korpu. Popust se samo prikazuje: konačno ga računa server
// pri slanju porudžbine.

const KLJUC = "interhug-kupon";
const slusaoci = new Set<() => void>();

function procitaj() {
  try {
    return localStorage.getItem(KLJUC);
  } catch {
    return null;
  }
}

function sacuvaj(kod: string | null) {
  try {
    if (kod) localStorage.setItem(KLJUC, kod);
    else localStorage.removeItem(KLJUC);
  } catch {
    // privatni režim: kupon važi samo do osvežavanja
  }
  slusaoci.forEach((s) => s());
}

function pretplati(s: () => void) {
  slusaoci.add(s);
  const naDrugomTabu = (e: StorageEvent) => e.key === KLJUC && s();
  window.addEventListener("storage", naDrugomTabu);
  return () => {
    slusaoci.delete(s);
    window.removeEventListener("storage", naDrugomTabu);
  };
}

export type PodaciKupona = {
  kod: string;
  opis: string;
  tip: "PROCENAT" | "IZNOS" | "BESPLATNA_DOSTAVA";
  medjuzbir: number;
  popust: number;
  dostava: number;
  ukupno: number;
};

type Rezultat = { kljuc: string } & ({ ok: true; podaci: PodaciKupona } | { ok: false; poruka: string });

export function useKupon() {
  const kod = useSyncExternalStore(pretplati, procitaj, () => null);
  const { stavke, ucitano } = useKorpa();
  const { korisnik } = useAuth();
  const [rezultat, setRezultat] = useState<Rezultat | null>(null);

  const zaProveru = useMemo(
    () =>
      stavke
        .filter((s) => s.dostupno !== false && s.kolicina > 0)
        .map((s) => ({ varijantaId: s.varijantaId, kolicina: s.kolicina })),
    [stavke],
  );
  // Kupon se ponovo proverava kad se promeni korpa, kod ili prijavljen korisnik.
  const kljuc = JSON.stringify([kod, korisnik?.id ?? null, zaProveru]);

  useEffect(() => {
    if (!kod || !ucitano || !zaProveru.length) return;
    const prekid = new AbortController();
    fetch("/api/kuponi/provera", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kod, stavke: zaProveru }),
      signal: prekid.signal,
    })
      .then(async (r) => {
        const telo = (await r.json().catch(() => ({}))) as { data?: PodaciKupona; error?: { message?: string } };
        setRezultat(
          r.ok && telo.data
            ? { kljuc, ok: true, podaci: telo.data }
            : { kljuc, ok: false, poruka: telo.error?.message ?? "Kupon nije moguće proveriti." },
        );
      })
      .catch((g) => {
        if (prekid.signal.aborted) return;
        console.error(g);
        setRezultat({ kljuc, ok: false, poruka: "Nema veze sa serverom. Pokušajte ponovo." });
      });
    return () => prekid.abort();
  }, [kljuc, kod, ucitano, zaProveru]);

  const primeni = useCallback((novKod: string) => sacuvaj(novKod.trim().toUpperCase() || null), []);
  const ukloni = useCallback(() => sacuvaj(null), []);

  const aktuelan = rezultat?.kljuc === kljuc ? rezultat : null;
  return {
    kod,
    proverava: !!kod && !!zaProveru.length && !aktuelan,
    vazi: aktuelan?.ok ? aktuelan.podaci : null,
    greska: aktuelan && !aktuelan.ok ? aktuelan.poruka : null,
    primeni,
    ukloni,
  };
}
