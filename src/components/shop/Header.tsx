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
  { href: "/", naziv: "Početna" },
  { href: "/prodavnica", naziv: "Prodavnica" },
  { href: "/kolekcije", naziv: "Kolekcije" },
];

const ikonica = "relative grid size-11 max-sm:w-10 place-items-center rounded-full transition hover:bg-paper-dark";

function NavLinkovi({ putanja = "" }: { putanja?: string }) {
  return (
    <ul className="flex gap-6 text-[15px] font-bold uppercase tracking-[0.05em] lg:gap-10">
      {navigacija.map((stavka) => {
        const aktivna = stavka.href === "/" ? putanja === "/" : putanja.startsWith(stavka.href);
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

        <nav aria-label="Glavna navigacija" className="hidden md:block">
          {/* Na stranicama sa promenljivom adresom (npr. /prodavnica/[kategorija]) putanja se zna tek u browseru */}
          <Suspense fallback={<NavLinkovi />}>
            <AktivniNavLinkovi />
          </Suspense>
        </nav>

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
            <RiShoppingBag3Line className="size-6" />
            {korpa.brojStavki > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-crimson px-1 text-[11px] font-bold leading-[18px] text-snow">
                {korpa.brojStavki > 99 ? "99+" : korpa.brojStavki}
              </span>
            )}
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
