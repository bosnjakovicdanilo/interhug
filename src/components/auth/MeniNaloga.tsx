"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RiUser3Line } from "@remixicon/react";
import { useMesto } from "@/components/shop/MestoUHeaderu";
import { Zaokruzeno } from "@/components/ui/Zaokruzeno";
import { SACUVANO } from "@/lib/uloge";
import { useAuth, type Uloga } from "./AuthProvider";

// Ikonica naloga u headeru (zadatak 12). Gost ide na prijavu,
// prijavljen korisnik dobija mali meni koji zavisi od uloge.

const OSOBLJE: Uloga[] = ["ADMIN", "MENADZER"];

export function stavkeNaloga(uloga: Uloga) {
  return [
    { href: "/nalog", naziv: "Moj nalog" },
    { href: "/nalog/porudzbine", naziv: "Moje porudžbine" },
    { href: "/nalog/kuponi", naziv: "Moji kuponi" },
    { href: SACUVANO, naziv: "Sačuvani proizvodi" },
    { href: "/nalog/podaci", naziv: "Podaci i lozinka" },
    ...(OSOBLJE.includes(uloga) ? [{ href: "/admin", naziv: "Admin panel" }] : []),
  ];
}

export function MeniNaloga({ className, krug }: { className: string; krug: string }) {
  const { status, korisnik, odjava } = useAuth();
  const router = useRouter();
  const putanja = usePathname();
  const { mesto, klikni } = useMesto(putanja);
  const [otvoren, setOtvoren] = useState(false);
  const omotac = useRef<HTMLDivElement>(null);
  const dugme = useRef<HTMLButtonElement>(null);

  // Zatvaranje: Escape (fokus se vraća na dugme) i klik van menija.
  useEffect(() => {
    if (!otvoren) return;
    const naTaster = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOtvoren(false);
        dugme.current?.focus();
      }
    };
    const naKlik = (e: PointerEvent) => {
      if (!omotac.current?.contains(e.target as Node)) setOtvoren(false);
    };
    window.addEventListener("keydown", naTaster);
    document.addEventListener("pointerdown", naKlik);
    return () => {
      window.removeEventListener("keydown", naTaster);
      document.removeEventListener("pointerdown", naKlik);
    };
  }, [otvoren]);

  // Zatvori meni kad se promeni stranica.
  const [prethodna, setPrethodna] = useState(putanja);
  if (prethodna !== putanja) {
    setPrethodna(putanja);
    setOtvoren(false);
  }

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
        className={`${className} ${uProfilu || otvoren ? "text-wine" : ""}`}
        aria-label={`Nalog: ${korisnik.ime}`}
        aria-expanded={otvoren}
        aria-controls="meni-naloga"
        onClick={() => setOtvoren((o) => !o)}
      >
        {(uProfilu || otvoren) && <Zaokruzeno mali className={krug} />}
        <RiUser3Line className="size-6" />
        <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-crimson" />
      </button>

      {otvoren && (
        <div
          id="meni-naloga"
          className="absolute right-0 top-full mt-4 w-64 overflow-hidden rounded-2xl border border-carbon/10 bg-list shadow-xl shadow-carbon/20"
        >
          <p className="border-b border-carbon/10 px-4 py-3 text-sm">
            <span className="block font-bold">
              {korisnik.ime} {korisnik.prezime}
            </span>
            <span className="block truncate text-carbon/70">{korisnik.email}</span>
          </p>
          <ul className="py-1 text-sm font-bold">
            {stavkeNaloga(korisnik.uloga).map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  onClick={() => setOtvoren(false)}
                  aria-current={putanja === s.href ? "page" : undefined}
                  className={`flex items-center gap-2 px-4 py-2.5 hover:text-crimson ${putanja === s.href ? "bg-wine/8 text-wine" : ""}`}
                >
                  {putanja === s.href && <span aria-hidden className="size-1.5 rounded-full bg-crimson" />}
                  {s.naziv}
                </Link>
              </li>
            ))}
            <li className="border-t border-carbon/10">
              <button
                type="button"
                className="block w-full px-4 py-2.5 text-left hover:bg-paper hover:text-wine"
                onClick={async () => {
                  setOtvoren(false);
                  await odjava();
                  router.replace("/");
                  router.refresh();
                }}
              >
                Odjavi se
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
