"use client";

import { usePathname } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { useStranicaIspod } from "@/components/proizvod/ListanjeProizvoda";

type Kontekst = { kliknuto: string | null; klikni: (href: string | null) => void };

const Mesto = createContext<Kontekst>({ kliknuto: null, klikni: () => {} });

function PratiPutanju({ klikni }: Pick<Kontekst, "klikni">) {
  const putanja = usePathname();
  useEffect(() => klikni(null), [putanja, klikni]);
  return null;
}

// Pamti na šta je u headeru upravo kliknuto, da se to zaokruži odmah, a ne tek kad se stranica otvori.
export function MestoUHeaderu({ children }: { children: ReactNode }) {
  const [kliknuto, klikni] = useState<string | null>(null);
  return (
    <Mesto.Provider value={{ kliknuto, klikni }}>
      <Suspense fallback={null}>
        <PratiPutanju klikni={klikni} />
      </Suspense>
      {children}
    </Mesto.Provider>
  );
}

// Adresa koju treba zaokružiti: ono na šta je kliknuto, inače trenutna stranica (za proizvod ona ispod njega).
export function useMesto(putanja: string) {
  const { kliknuto, klikni } = useContext(Mesto);
  const stranica = useStranicaIspod(putanja);
  return { mesto: kliknuto ?? stranica, klikni };
}
