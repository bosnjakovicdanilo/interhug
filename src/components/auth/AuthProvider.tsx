"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { zapisiPrijavu } from "@/lib/oznaka-prijave";

// Ko je prijavljen, dostupno u celoj aplikaciji preko useAuth().
// Razgovara sa /api/auth/* rutama (zadaci 9 i 10).

export type Uloga = "ADMIN" | "MENADZER" | "KUPAC";

export type Korisnik = {
  id: string;
  ime: string;
  prezime: string;
  email: string;
  uloga: Uloga;
  datumKreiranja: string;
};

export type StatusPrijave = "ucitavanje" | "prijavljen" | "gost";

export type PodaciRegistracije = {
  ime: string;
  prezime: string;
  email: string;
  lozinka: string;
  potvrdaLozinke?: string;
};

// Greška sa servera: { error: { code, message } }
export class ApiGreska extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function pozovi<T>(url: string, init?: RequestInit): Promise<T> {
  let odgovor: Response;
  try {
    odgovor = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      credentials: "same-origin",
    });
  } catch {
    throw new ApiGreska("MREZA", "Nema veze sa serverom. Pokušaj ponovo.", 0);
  }
  const telo = await odgovor.json().catch(() => null);
  if (!odgovor.ok) {
    throw new ApiGreska(
      telo?.error?.code ?? "SERVER_ERROR",
      telo?.error?.message ?? "Došlo je do greške. Pokušaj ponovo.",
      odgovor.status,
    );
  }
  return telo?.data as T;
}

type AuthKontekst = {
  status: StatusPrijave;
  korisnik: Korisnik | null;
  prijava: (email: string, lozinka: string) => Promise<Korisnik>;
  registracija: (podaci: PodaciRegistracije) => Promise<Korisnik>;
  odjava: () => Promise<void>;
  osvezi: () => Promise<void>;
};

const Kontekst = createContext<AuthKontekst | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [korisnik, setKorisnik] = useState<Korisnik | null>(null);
  const [status, setStatus] = useState<StatusPrijave>("ucitavanje");

  const postavi = useCallback((k: Korisnik | null) => {
    setKorisnik(k);
    setStatus(k ? "prijavljen" : "gost");
    zapisiPrijavu(k !== null);
  }, []);

  const osvezi = useCallback(async () => {
    try {
      const { korisnik } = await pozovi<{ korisnik: Korisnik | null }>("/api/auth/me");
      postavi(korisnik);
    } catch {
      postavi(null);
    }
  }, [postavi]);

  useEffect(() => {
    // Učitavanje sesije pri prvom prikazu.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    osvezi();
  }, [osvezi]);

  const prijava = useCallback(
    async (email: string, lozinka: string) => {
      const { korisnik } = await pozovi<{ korisnik: Korisnik }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, lozinka }),
      });
      postavi(korisnik);
      return korisnik;
    },
    [postavi],
  );

  // Posle uspešne registracije odmah prijavljuje korisnika.
  const registracija = useCallback(
    async (podaci: PodaciRegistracije) => {
      await pozovi<Korisnik>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(podaci),
      });
      return prijava(podaci.email, podaci.lozinka);
    },
    [prijava],
  );

  const odjava = useCallback(async () => {
    try {
      await pozovi("/api/auth/logout", { method: "POST" });
    } finally {
      postavi(null);
    }
  }, [postavi]);

  const vrednost = useMemo(
    () => ({ status, korisnik, prijava, registracija, odjava, osvezi }),
    [status, korisnik, prijava, registracija, odjava, osvezi],
  );

  return <Kontekst.Provider value={vrednost}>{children}</Kontekst.Provider>;
}

export function useAuth() {
  const k = useContext(Kontekst);
  if (!k) throw new Error("useAuth mora da se koristi unutar <AuthProvider>.");
  return k;
}

// Dozvoljava samo relativne putanje na istom sajtu (štiti od preusmeravanja na tuđe sajtove).
export function bezbednaPutanja(sledeca: string | null | undefined, podrazumevana = "/") {
  if (!sledeca || !sledeca.startsWith("/") || sledeca.startsWith("//") || sledeca.startsWith("/\\")) {
    return podrazumevana;
  }
  return sledeca;
}

// Stranica se učitava cela: dok je bio gost, browser je upamtio da ga /nalog i /nalog/sacuvano vraćaju na prijavu.
export function otvoriPoslePrijave(putanja: string) {
  window.location.replace(putanja);
}
