"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAktivnaStavka } from "@/components/ui/useAktivnaStavka";

export const DELOVI_NALOGA = [
  { href: "/nalog", naziv: "Pregled" },
  { href: "/nalog/porudzbine", naziv: "Moje porudžbine" },
  { href: "/nalog/kuponi", naziv: "Moji kuponi" },
  { href: "/lista-zelja", naziv: "Lista želja" },
  { href: "/nalog/podaci", naziv: "Podaci i lozinka" },
];

// Navigacija naloga: kolona na računaru, red koji se skroluje na telefonu.
export function NavNaloga() {
  const putanja = usePathname();
  const lista = useAktivnaStavka<HTMLElement>(putanja);
  return (
    <nav ref={lista} aria-label="Nalog" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {DELOVI_NALOGA.map((d) => {
          const aktivan = putanja === d.href;
          return (
            <li key={d.href} className="shrink-0">
              <Link
                href={d.href}
                aria-current={aktivan ? "page" : undefined}
                className={`block rounded-full px-4 py-2.5 text-sm font-bold transition lg:rounded-xl ${
                  aktivan ? "bg-wine text-snow" : "hover:bg-paper-dark"
                }`}
              >
                {d.naziv}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
