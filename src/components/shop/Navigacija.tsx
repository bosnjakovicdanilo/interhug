"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

export const navigacija = [
  { href: "/", naziv: "Početna" },
  { href: "/prodavnica", naziv: "Prodavnica" },
  { href: "/kolekcije", naziv: "Kolekcije" },
];

function NavLinkovi({ putanja = "" }: { putanja?: string }) {
  return (
    <ul className="flex gap-6 text-[15px] font-bold uppercase tracking-[0.05em] lg:gap-10">
      {navigacija.map((stavka) => {
        const aktivna = stavka.href === "/" ? putanja === "/" : putanja.startsWith(stavka.href);
        return (
          <li key={stavka.href}>
            <Link
              href={stavka.href}
              prefetch // sadržaj je spreman pre klika
              aria-current={aktivna ? "page" : undefined}
              className={`relative py-1 after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:bg-crimson after:transition-all hover:after:w-full ${
                aktivna ? "after:w-full" : "after:w-0"
              }`}
            >
              {stavka.naziv}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function AktivniNavLinkovi() {
  return <NavLinkovi putanja={usePathname()} />;
}

export function Navigacija() {
  return (
    <nav aria-label="Glavna navigacija" className="hidden md:block">
      {/* Na stranicama sa promenljivom adresom (npr. /prodavnica/[kategorija]) putanja se zna tek u browseru */}
      <Suspense fallback={<NavLinkovi />}>
        <AktivniNavLinkovi />
      </Suspense>
    </nav>
  );
}
