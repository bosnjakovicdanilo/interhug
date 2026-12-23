"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  RiCoupon3Line,
  RiHeart3Line,
  RiHomeHeartLine,
  RiLockPasswordLine,
  RiShoppingBag3Line,
} from "@remixicon/react";
import { useAktivnaStavka } from "@/components/ui/useAktivnaStavka";
import { SACUVANO } from "@/lib/uloge";

export const DELOVI_NALOGA = [
  { href: "/nalog", naziv: "Pregled", Ikonica: RiHomeHeartLine },
  { href: "/nalog/porudzbine", naziv: "Porudžbine", Ikonica: RiShoppingBag3Line },
  { href: SACUVANO, naziv: "Sačuvano", Ikonica: RiHeart3Line },
  { href: "/nalog/kuponi", naziv: "Kuponi", Ikonica: RiCoupon3Line },
  { href: "/nalog/podaci", naziv: "Podaci i lozinka", Ikonica: RiLockPasswordLine },
];

// Delovi naloga, istog izgleda kao kategorije u prodavnici. Crna podloga klizi do dela na koji se klikne.
export function NavNaloga() {
  const putanja = usePathname();
  const [kliknuto, setKliknuto] = useState<{ sa: string; na: string } | null>(null);
  const izabran = kliknuto?.sa === putanja ? kliknuto.na : putanja;
  const lista = useAktivnaStavka<HTMLElement>(izabran);
  const podloga = useRef<HTMLSpanElement>(null);
  const [spremna, setSpremna] = useState(false); // dok se ne izmeri, crno je samo dugme

  useEffect(() => {
    const nav = lista.current;
    if (!nav) return;
    const postavi = () => {
      const link = nav.querySelector<HTMLElement>(`[data-deo="${izabran}"]`);
      if (!link || !podloga.current) return setSpremna(false);
      podloga.current.style.translate = `${link.offsetLeft}px 0`;
      podloga.current.style.width = `${link.offsetWidth}px`;
      setSpremna(true);
    };
    const merac = new ResizeObserver(postavi); // i kad se učita font
    nav.querySelectorAll("a").forEach((a) => merac.observe(a));
    return () => merac.disconnect();
  }, [izabran, lista]);

  return (
    <nav ref={lista} aria-label="Nalog" className="overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto">
      <ul className="relative mx-auto flex w-max gap-2">
        <span
          ref={podloga}
          aria-hidden
          className={`absolute inset-y-0 left-0 rounded-full bg-carbon ${
            spremna ? "transition-[translate,width] duration-500 ease-glatko motion-reduce:transition-none" : "invisible"
          }`}
        />
        {DELOVI_NALOGA.map(({ href, naziv, Ikonica }) => {
          const aktivan = izabran === href;
          return (
            <li key={href}>
              <Link
                href={href}
                data-deo={href}
                onNavigate={() => setKliknuto({ sa: putanja, na: href })}
                aria-current={aktivan ? "page" : undefined}
                className={`group relative flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2.5 text-sm font-bold transition-colors duration-300 ${
                  aktivan ? `border-transparent text-snow ${spremna ? "" : "bg-carbon"}` : "border-carbon/20 hover:border-carbon"
                }`}
              >
                <Ikonica className="size-[18px] transition-transform duration-300 ease-glatko group-hover:scale-115 motion-reduce:transition-none" />
                {naziv}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
