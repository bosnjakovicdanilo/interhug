"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

// Delovi naloga kao jezičci na fascikli. Otvoreni je iste boje kao list ispod, pa izgledaju kao jedan komad.
export function NavNaloga() {
  const putanja = usePathname();
  const lista = useAktivnaStavka<HTMLElement>(putanja);
  return (
    <nav ref={lista} aria-label="Nalog" className="overflow-x-auto px-3 pt-2 [scrollbar-width:none] sm:px-8">
      <ul className="flex w-max gap-1.5">
        {DELOVI_NALOGA.map(({ href, naziv, Ikonica }) => {
          const aktivan = putanja === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={aktivan ? "page" : undefined}
                className={`flex items-center gap-2 rounded-t-xl px-4 pt-3 text-sm font-black uppercase tracking-wide transition sm:px-5 ${
                  aktivan
                    ? "-mt-1.5 bg-list pb-4 text-wine shadow-[0_-3px_0_var(--color-crimson)]"
                    : "bg-paper-dark pb-2.5 text-carbon/75 hover:bg-[#d9ccb6] hover:text-carbon"
                }`}
              >
                <Ikonica className="size-[18px]" />
                {naziv}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
