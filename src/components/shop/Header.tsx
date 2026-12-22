"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { RiMenuLine, RiSearchLine } from "@remixicon/react";
import { RacunKorpe } from "@/components/korpa/RacunKorpe";
import { ikonica, IkoniceHeadera } from "./IkoniceHeadera";
import { MobilniMeni } from "./MobilniMeni";
import { Navigacija } from "./Navigacija";
import { PoljePretrage } from "./PoljePretrage";

// Header kao prošivena etiketa: logo, meni i ikonice na jednom komadu papira iznad stranice.
export function Header() {
  const [meniOtvoren, setMeniOtvoren] = useState(false);
  const [pretragaOtvorena, setPretragaOtvorena] = useState(false);
  const lupa = useRef<HTMLButtonElement>(null);

  return (
    <header className="pointer-events-none sticky top-0 z-50 h-[var(--visina-headera)] px-[clamp(8px,1.6vw,28px)] pb-1 pt-2">
      <div className="papir sav pointer-events-auto grid h-full grid-cols-[1fr_auto] items-center gap-2 rounded-[18px] bg-etiketa pl-[clamp(14px,2vw,30px)] pr-[clamp(10px,1.6vw,24px)] shadow-[0_1px_0_#fff_inset,0_1px_2px_rgb(23_23_23/0.18),0_10px_24px_-14px_rgb(23_23_23/0.45)] md:grid-cols-[1fr_auto_1fr] md:gap-4">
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
      <RacunKorpe />
    </header>
  );
}
