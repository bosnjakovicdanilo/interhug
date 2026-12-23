"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  RiCoupon3Line,
  RiHeart3Line,
  RiHomeHeartLine,
  RiLockPasswordLine,
  RiLogoutBoxRLine,
  RiSettings3Line,
  RiShoppingBag3Line,
  RiUser3Line,
} from "@remixicon/react";
import { useListaZelja } from "@/components/listaZelja/ListaZeljaProvider";
import { useMeniNaloga, useMesto } from "@/components/shop/MestoUHeaderu";
import { Zaokruzeno } from "@/components/ui/Zaokruzeno";
import { useSamoJedno, useZatvaranje } from "@/components/ui/useZatvaranje";
import { SACUVANO } from "@/lib/uloge";
import { useAuth, type Uloga } from "./AuthProvider";

// Ikonica naloga u headeru (zadatak 12). Gost ide na prijavu,
// prijavljen korisnik dobija mali meni koji zavisi od uloge.

const OSOBLJE: Uloga[] = ["ADMIN", "MENADZER"];

export function stavkeNaloga(uloga: Uloga) {
  return [
    { href: "/nalog", naziv: "Moj nalog", Ikonica: RiHomeHeartLine },
    { href: "/nalog/porudzbine", naziv: "Moje porudžbine", Ikonica: RiShoppingBag3Line },
    { href: "/nalog/kuponi", naziv: "Moji kuponi", Ikonica: RiCoupon3Line },
    { href: SACUVANO, naziv: "Sačuvani proizvodi", Ikonica: RiHeart3Line },
    { href: "/nalog/podaci", naziv: "Podaci i lozinka", Ikonica: RiLockPasswordLine },
    ...(OSOBLJE.includes(uloga) ? [{ href: "/admin", naziv: "Admin panel", Ikonica: RiSettings3Line }] : []),
  ];
}

const stavka = "group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors duration-200";
const ikonicaStavke =
  "size-5 shrink-0 transition-transform duration-300 ease-glatko group-hover:translate-x-0.5 group-hover:scale-110 motion-reduce:transition-none";

export function MeniNaloga({ className, krug }: { className: string; krug: string }) {
  const { status, korisnik, odjava } = useAuth();
  const router = useRouter();
  const putanja = usePathname();
  const { mesto, klikni } = useMesto(putanja);
  const { otvoren, postavi: setOtvoren } = useMeniNaloga();
  const zelje = useListaZelja();
  const omotac = useRef<HTMLDivElement>(null);
  const dugme = useRef<HTMLButtonElement>(null);

  useZatvaranje(
    otvoren,
    () => {
      setOtvoren(false);
      dugme.current?.focus();
    },
    false,
  );
  useSamoJedno(otvoren, () => setOtvoren(false));

  // Klik van menija ga zatvara
  useEffect(() => {
    if (!otvoren) return;
    const naKlik = (e: PointerEvent) => {
      if (!omotac.current?.contains(e.target as Node)) setOtvoren(false);
    };
    document.addEventListener("pointerdown", naKlik);
    return () => document.removeEventListener("pointerdown", naKlik);
  }, [otvoren, setOtvoren]);

  // Sačuvani proizvodi imaju svoju ikonicu, pa je tada zaokruženo srce, a ne profil.
  const uProfilu = mesto !== SACUVANO && ["/nalog", "/prijava", "/registracija"].some((p) => mesto.startsWith(p));

  if (status !== "prijavljen" || !korisnik) {
    return (
      <Link
        href="/prijava"
        onNavigate={() => klikni("/prijava")}
        className={`${className} ${uProfilu ? "text-wine" : ""}`}
        aria-current={uProfilu ? "page" : undefined}
        aria-label="Prijava"
      >
        {uProfilu && <Zaokruzeno mali className={krug} />}
        <RiUser3Line className="size-6" />
      </Link>
    );
  }

  return (
    <div ref={omotac} className="relative">
      <button
        ref={dugme}
        type="button"
        className={`${className} ${uProfilu ? "text-wine" : ""}`}
        aria-label={`Nalog: ${korisnik.ime}`}
        aria-expanded={otvoren}
        aria-controls="meni-naloga"
        onClick={() => setOtvoren(!otvoren)}
      >
        {uProfilu && <Zaokruzeno mali className={krug} />}
        <RiUser3Line className="size-6" />
        {!uProfilu && <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-crimson" />}
      </button>

      <div
        id="meni-naloga"
        inert={!otvoren}
        data-otvoren={otvoren}
        className="iskace absolute right-0 top-full mt-4 w-72 origin-top-right rounded-[22px] border border-carbon/10 bg-list p-2 shadow-xl shadow-carbon/20"
      >
        <div className="flex items-center gap-3 px-3 pb-3.5 pt-2.5">
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-wine text-lg font-black uppercase text-snow">
            {korisnik.ime[0]}
          </span>
          <p className="min-w-0 text-sm">
            <span className="block truncate text-base font-black leading-tight">
              {korisnik.ime} {korisnik.prezime}
            </span>
            <span className="block truncate text-carbon/70">{korisnik.email}</span>
          </p>
        </div>
        <ul className="border-y border-carbon/10 py-2">
          {stavkeNaloga(korisnik.uloga).map(({ href, naziv, Ikonica }) => {
            const aktivna = putanja === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOtvoren(false)}
                  aria-current={aktivna ? "page" : undefined}
                  className={`${stavka} ${aktivna ? "bg-wine/8 text-wine" : "hover:bg-paper hover:text-wine"}`}
                >
                  <Ikonica className={ikonicaStavke} />
                  {naziv}
                  {href === SACUVANO && zelje.broj > 0 && <span className="ml-auto text-carbon/60">{zelje.broj}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className={`${stavka} mt-2 w-full hover:bg-paper hover:text-wine`}
          onClick={async () => {
            setOtvoren(false);
            await odjava();
            router.replace("/");
            router.refresh();
          }}
        >
          <RiLogoutBoxRLine className={ikonicaStavke} />
          Odjavi se
        </button>
      </div>
    </div>
  );
}
