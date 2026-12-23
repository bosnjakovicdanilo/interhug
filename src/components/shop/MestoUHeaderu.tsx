"use client";

import { usePathname } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { useKorpa } from "@/components/korpa/CartProvider";
import { useStranicaIspod } from "@/components/proizvod/ListanjeProizvoda";

type Kontekst = {
  kliknuto: string | null;
  klikni: (href: string | null) => void;
  meniNaloga: boolean; // da li je otvoren padajući meni naloga
  postaviMeniNaloga: (otvoren: boolean) => void;
};

const Mesto = createContext<Kontekst>({ kliknuto: null, klikni: () => {}, meniNaloga: false, postaviMeniNaloga: () => {} });

function PratiPutanju({ klikni, postaviMeniNaloga }: Pick<Kontekst, "klikni" | "postaviMeniNaloga">) {
  const putanja = usePathname();
  useEffect(() => {
    klikni(null);
    postaviMeniNaloga(false);
  }, [putanja, klikni, postaviMeniNaloga]);
  return null;
}

// Pamti na šta je u headeru upravo kliknuto, da se to zaokruži odmah, a ne tek kad se stranica otvori.
export function MestoUHeaderu({ children }: { children: ReactNode }) {
  const [kliknuto, klikni] = useState<string | null>(null);
  const [meniNaloga, postaviMeniNaloga] = useState(false);
  return (
    <Mesto.Provider value={{ kliknuto, klikni, meniNaloga, postaviMeniNaloga }}>
      <Suspense fallback={null}>
        <PratiPutanju klikni={klikni} postaviMeniNaloga={postaviMeniNaloga} />
      </Suspense>
      {children}
    </Mesto.Provider>
  );
}

// Adresa koju treba zaokružiti, uvek samo jedna: otvorena korpa ili meni naloga, pa ono na šta je kliknuto, inače trenutna stranica (za proizvod ona ispod njega).
export function useMesto(putanja: string) {
  const { kliknuto, klikni, meniNaloga } = useContext(Mesto);
  const korpa = useKorpa();
  const stranica = useStranicaIspod(putanja);
  const otvoreno = korpa.otvorena ? "/korpa" : meniNaloga ? "/nalog" : null;
  return { mesto: otvoreno ?? kliknuto ?? stranica, klikni };
}

export function useMeniNaloga() {
  const { meniNaloga, postaviMeniNaloga } = useContext(Mesto);
  return { otvoren: meniNaloga, postavi: postaviMeniNaloga };
}
