"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { RiHeart3Line, RiMenuLine, RiSearchLine, RiShoppingBag3Line } from "@remixicon/react";
import { useAuth } from "@/components/auth/AuthProvider";
import { MeniNaloga, stavkeNaloga } from "@/components/auth/MeniNaloga";
import { useKorpa } from "@/components/korpa/CartProvider";
import { KorpaDrawer } from "@/components/korpa/KorpaDrawer";
import { useListaZelja } from "@/components/listaZelja/ListaZeljaProvider";
import { Drawer } from "@/components/ui/Drawer";
import { PoljePretrage } from "./PoljePretrage";

const navigacija = [
  { href: "/prodavnica", naziv: "Prodavnica" },
  { href: "/kolekcije", naziv: "Kolekcije" },
];

const ikonica = "relative grid size-11 place-items-center rounded-full transition hover:bg-paper-dark";

function NavLinkovi({ putanja = "" }: { putanja?: string }) {
  return (
    <ul className="flex gap-8 text-sm font-bold uppercase tracking-[0.08em]">
      {navigacija.map((stavka) => {
        const aktivna = putanja.startsWith(stavka.href);
        return (
          <li key={stavka.href}>
            <Link
              href={stavka.href}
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

export function Header() {
  const [meniOtvoren, setMeniOtvoren] = useState(false);
  const [pretragaOtvorena, setPretragaOtvorena] = useState(false);
  const zaglavlje = useRef<HTMLElement>(null);
  const { korisnik, odjava } = useAuth();
  const router = useRouter();
  const korpa = useKorpa();
  const zelje = useListaZelja();

  // Stavke naloga u mobilnom meniju zavise od toga ko je prijavljen (zadatak 12).
  const nalogStavke = korisnik ? stavkeNaloga(korisnik.uloga) : [{ href: "/prijava", naziv: "Prijava" }];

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
    <header ref={zaglavlje} className="sticky top-0 z-50 border-b border-carbon/15 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[70px] lg:px-10">
        <Link href="/" aria-label="Interhug početna" className="shrink-0">
          <Image src="/brand/logo-horizontalni.svg" alt="Interhug" width={120} height={34} className="h-8 w-auto lg:h-[34px]" priority />
        </Link>

        <nav aria-label="Glavna navigacija" className="hidden md:block">
          {/* Na stranicama sa promenljivom adresom (npr. /prodavnica/[kategorija]) putanja se zna tek u browseru */}
          <Suspense fallback={<NavLinkovi />}>
            <AktivniNavLinkovi />
          </Suspense>
        </nav>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            className={ikonica}
            aria-label="Pretraga"
            aria-expanded={pretragaOtvorena}
            onClick={() => setPretragaOtvorena((o) => !o)}
          >
            <RiSearchLine className="size-[22px]" />
          </button>
          <div className="hidden sm:block">
            <Suspense fallback={<span className={ikonica} />}>
              <MeniNaloga className={ikonica} />
            </Suspense>
          </div>
          <Link href="/lista-zelja" className={ikonica} aria-label={zelje.broj ? `Lista želja, ${zelje.broj}` : "Lista želja"}>
            <RiHeart3Line className="size-[22px]" />
            {zelje.broj > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-crimson px-1 text-[11px] font-bold leading-[18px] text-snow">
                {zelje.broj > 99 ? "99+" : zelje.broj}
              </span>
            )}
          </Link>
          {/* Korpa (zadatak 19): otvara drawer, brojač se vidi tek kad se korpa učita */}
          <button
            type="button"
            className={ikonica}
            aria-label={korpa.brojStavki ? `Korpa, ${korpa.brojStavki} kom.` : "Korpa"}
            aria-expanded={korpa.otvorena}
            onClick={korpa.otvori}
          >
            <RiShoppingBag3Line className="size-[22px]" />
            {korpa.brojStavki > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-crimson px-1 text-[11px] font-bold leading-[18px] text-snow">
                {korpa.brojStavki > 99 ? "99+" : korpa.brojStavki}
              </span>
            )}
          </button>
          <button type="button" className={`${ikonica} md:hidden`} aria-label="Meni" onClick={() => setMeniOtvoren(true)}>
            <RiMenuLine className="size-[22px]" />
          </button>
        </div>
      </div>

      {pretragaOtvorena && <PoljePretrage onZatvori={() => setPretragaOtvorena(false)} />}

      <Drawer otvoren={meniOtvoren} onClose={() => setMeniOtvoren(false)} naslov="Meni" strana="levo">
        <nav aria-label="Mobilna navigacija">
          <ul className="flex flex-col text-2xl font-black uppercase">
            {[...navigacija, { href: "/lista-zelja", naziv: "Lista želja" }, ...nalogStavke].map((stavka) => (
              <li key={stavka.href} className="border-b border-carbon/10">
                <Link href={stavka.href} onClick={() => setMeniOtvoren(false)} className="block py-4 hover:text-wine">
                  {stavka.naziv}
                </Link>
              </li>
            ))}
            {korisnik && (
              <li className="border-b border-carbon/10">
                <button
                  type="button"
                  className="block w-full py-4 text-left uppercase hover:text-wine"
                  onClick={async () => {
                    setMeniOtvoren(false);
                    await odjava();
                    router.replace("/");
                    router.refresh();
                  }}
                >
                  Odjavi se
                </button>
              </li>
            )}
          </ul>
        </nav>
      </Drawer>
      <KorpaDrawer />
    </header>
  );
}
