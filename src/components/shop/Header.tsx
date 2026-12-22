"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { RiHeart3Line, RiMenuLine, RiSearchLine, RiShoppingBag3Line } from "@remixicon/react";
import { MeniNaloga } from "@/components/auth/MeniNaloga";
import { useKorpa } from "@/components/korpa/CartProvider";
import { KorpaDrawer } from "@/components/korpa/KorpaDrawer";
import { useListaZelja } from "@/components/listaZelja/ListaZeljaProvider";
import { MobilniMeni } from "./MobilniMeni";
import { Navigacija } from "./Navigacija";
import { PoljePretrage } from "./PoljePretrage";

const ikonica = "relative grid size-11 max-sm:w-10 place-items-center rounded-full transition hover:bg-paper-dark";

function Brojac({ broj }: { broj: number }) {
  if (broj === 0) return null;
  return (
    <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-crimson px-1 text-[11px] font-bold leading-[18px] text-snow">
      {broj > 99 ? "99+" : broj}
    </span>
  );
}

export function Header() {
  const [meniOtvoren, setMeniOtvoren] = useState(false);
  const [pretragaOtvorena, setPretragaOtvorena] = useState(false);
  const zaglavlje = useRef<HTMLElement>(null);
  const korpa = useKorpa();
  const zelje = useListaZelja();

  // Klik van headera zatvara pretragu
  useEffect(() => {
    if (!pretragaOtvorena) return;
    const naKlik = (e: PointerEvent) => {
      if (!zaglavlje.current?.contains(e.target as Node)) setPretragaOtvorena(false);
    };
    document.addEventListener("pointerdown", naKlik);
    return () => document.removeEventListener("pointerdown", naKlik);
  }, [pretragaOtvorena]);

  return (
    <header ref={zaglavlje} className="sticky top-0 z-50 border-b border-carbon/15 bg-paper">
      <div className="grid h-[calc(var(--visina-headera)-1px)] grid-cols-[1fr_auto] items-center gap-2 px-[clamp(14px,4vw,56px)] md:grid-cols-[1fr_auto_1fr] md:gap-4">
        <Link href="/" aria-label="Interhug početna" className="justify-self-start">
          <Image
            src="/brand/logo-horizontalni.svg"
            alt="Interhug"
            width={212}
            height={60}
            className="h-[clamp(36px,11.5vw,46px)] w-auto max-w-none md:h-[clamp(46px,5.6vw,60px)]"
            preload
          />
        </Link>

        <Navigacija />

        <div className="flex items-center justify-self-end sm:gap-0.5">
          <button
            type="button"
            className={ikonica}
            aria-label="Pretraga"
            aria-expanded={pretragaOtvorena}
            onClick={() => setPretragaOtvorena((o) => !o)}
          >
            <RiSearchLine className="size-6" />
          </button>
          <Link href="/lista-zelja" className={ikonica} aria-label={zelje.broj ? `Lista želja, ${zelje.broj}` : "Lista želja"}>
            <RiHeart3Line className="size-6" />
            <Brojac broj={zelje.broj} />
          </Link>
          {/* Korpa (zadatak 19): otvara drawer, brojač se vidi tek kad se korpa učita */}
          <button
            type="button"
            className={ikonica}
            aria-label={korpa.brojStavki ? `Korpa, ${korpa.brojStavki} kom.` : "Korpa"}
            aria-expanded={korpa.otvorena}
            onClick={korpa.otvori}
          >
            <RiShoppingBag3Line className="size-6" />
            <Brojac broj={korpa.brojStavki} />
          </button>
          <div className="max-[359px]:hidden">
            <Suspense fallback={<span className={ikonica} />}>
              <MeniNaloga className={ikonica} />
            </Suspense>
          </div>
          <button type="button" className={`${ikonica} md:hidden`} aria-label="Meni" onClick={() => setMeniOtvoren(true)}>
            <RiMenuLine className="size-6" />
          </button>
        </div>
      </div>

      {pretragaOtvorena && <PoljePretrage onZatvori={() => setPretragaOtvorena(false)} />}

      <MobilniMeni otvoren={meniOtvoren} onClose={() => setMeniOtvoren(false)} />
      <KorpaDrawer />
    </header>
  );
}
