"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { RiMenuLine, RiSearchLine } from "@remixicon/react";
import { PanelKorpe } from "@/components/korpa/PanelKorpe";
import { useSamoJedno, zatvoriOtvoreno } from "@/components/ui/useZatvaranje";
import { ikonica, IkoniceHeadera } from "./IkoniceHeadera";
import { MestoUHeaderu } from "./MestoUHeaderu";
import { MobilniMeni } from "./MobilniMeni";
import { Navigacija } from "./Navigacija";
import { PoljePretrage } from "./PoljePretrage";

// Traka preko cele širine u boji stranice, odvojena samo tankom linijom.
export function Header() {
  const [meniOtvoren, setMeniOtvoren] = useState(false);
  const [pretragaOtvorena, setPretragaOtvorena] = useState(false);
  const lupa = useRef<HTMLButtonElement>(null);
  useSamoJedno(meniOtvoren, () => setMeniOtvoren(false));
  useSamoJedno(pretragaOtvorena, () => setPretragaOtvorena(false));

  return (
    <MestoUHeaderu>
      <header
        className="sticky top-0 z-50 h-[var(--visina-headera)] bg-paper border-b border-carbon/10"
        onClick={(e) => {
          // I link ka stranici na kojoj je posetilac već, kad se putanja ne menja
          if ((e.target as Element).closest("a")) zatvoriOtvoreno();
        }}
      >
        <div className="relative mx-auto grid h-full max-w-[2200px] grid-cols-[1fr_auto] items-center gap-2 px-[var(--ivica-headera)] md:grid-cols-[1fr_auto_1fr] md:gap-4">
          <Link href="/" aria-label="Interhug početna" className="relative justify-self-start">
            <Image
              src="/brand/logo-horizontalni.svg"
              alt="Interhug"
              width={212}
              height={60}
              className="h-[clamp(34px,10.5vw,42px)] w-auto max-w-none md:h-[clamp(44px,5vw,54px)]"
              preload
            />
          </Link>

          <Navigacija sakrivena={pretragaOtvorena} />

          <div className="relative flex items-center justify-self-end sm:gap-1">
            <button
              ref={lupa}
              type="button"
              className={ikonica}
              aria-label="Pretraga"
              aria-expanded={pretragaOtvorena}
              onClick={() => setPretragaOtvorena(true)}
            >
              <RiSearchLine className="size-6" />
            </button>
            <IkoniceHeadera />
            <button type="button" className={`${ikonica} md:hidden`} aria-label="Meni" onClick={() => setMeniOtvoren(true)}>
              <RiMenuLine className="size-6" />
            </button>
          </div>

          <PoljePretrage
            otvoreno={pretragaOtvorena}
            onZatvori={(vratiFokus) => {
              setPretragaOtvorena(false);
              if (vratiFokus) lupa.current?.focus();
            }}
          />
        </div>

        <MobilniMeni otvoren={meniOtvoren} onClose={() => setMeniOtvoren(false)} />
        <PanelKorpe />
      </header>
    </MestoUHeaderu>
  );
}
