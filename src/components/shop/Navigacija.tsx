"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Zaokruzeno } from "@/components/ui/Zaokruzeno";
import { useMesto } from "./MestoUHeaderu";

// „Prodavnica“ je označena i kad se stranica proizvoda otvori direktno.
export const navigacija = [
  { href: "/", naziv: "Početna", delovi: [] },
  { href: "/prodavnica", naziv: "Prodavnica", delovi: ["/prodavnica", "/proizvodi"] },
  { href: "/kolekcije", naziv: "Kolekcije", delovi: ["/kolekcije"] },
];

function NavLinkovi({ putanja = "" }: { putanja?: string }) {
  const { mesto, klikni } = useMesto(putanja);
  return (
    <ul className="flex gap-1 text-[15px] font-black uppercase tracking-[0.05em] lg:gap-4">
      {navigacija.map((stavka) => {
        const aktivna = mesto === stavka.href || stavka.delovi.some((d) => mesto.startsWith(d));
        return (
          <li key={stavka.href}>
            <Link
              href={stavka.href}
              onNavigate={() => klikni(stavka.href)}
              prefetch // sadržaj je spreman pre klika
              aria-current={aktivna ? "page" : undefined}
              className={`relative block px-4 py-2.5 transition hover:text-crimson ${aktivna ? "text-wine" : ""}`}
            >
              {aktivna && <Zaokruzeno className="inset-0 size-full" />}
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

// Dok je pretraga otvorena, meni se sklanja da polje ima mesta.
export function Navigacija({ sakrivena = false }: { sakrivena?: boolean }) {
  return (
    <nav
      aria-label="Glavna navigacija"
      inert={sakrivena}
      className={`hidden transition duration-200 md:block ${sakrivena ? "-translate-x-6 opacity-0" : ""}`}
    >
      {/* Na stranicama sa promenljivom adresom (npr. /prodavnica/[kategorija]) putanja se zna tek u browseru */}
      <Suspense fallback={<NavLinkovi />}>
        <AktivniNavLinkovi />
      </Suspense>
    </nav>
  );
}
