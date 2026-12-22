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

// Delovi naloga, istog izgleda kao kategorije u prodavnici.
export function NavNaloga() {
  const putanja = usePathname();
  const lista = useAktivnaStavka<HTMLElement>(putanja);
  return (
    <nav ref={lista} aria-label="Nalog" className="overflow-x-auto [scrollbar-width:none]">
      <ul className="mx-auto flex w-max gap-2">
        {DELOVI_NALOGA.map(({ href, naziv, Ikonica }) => {
          const aktivan = putanja === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={aktivan ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2.5 text-sm font-bold transition ${
                  aktivan
                    ? "border-carbon bg-carbon text-snow"
                    : "border-carbon/20 hover:border-carbon"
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
