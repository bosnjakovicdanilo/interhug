"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RiUser3Line } from "@remixicon/react";
import { useAuth, type Uloga } from "./AuthProvider";

// Ikonica naloga u headeru (zadatak 12). Gost ide na prijavu,
// prijavljen korisnik dobija mali meni koji zavisi od uloge.

const OSOBLJE: Uloga[] = ["ADMIN", "MENADZER"];

export function stavkeNaloga(uloga: Uloga) {
  return [
    { href: "/nalog", naziv: "Moj nalog" },
    { href: "/nalog/porudzbine", naziv: "Moje porudžbine" },
    { href: "/nalog/kuponi", naziv: "Moji kuponi" },
    ...(OSOBLJE.includes(uloga) ? [{ href: "/admin", naziv: "Admin panel" }] : []),
  ];
}

export function MeniNaloga({ className }: { className: string }) {
  const { status, korisnik, odjava } = useAuth();
  const router = useRouter();
  const putanja = usePathname();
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

  if (status !== "prijavljen" || !korisnik) {
    return (
      <Link href="/prijava" className={className} aria-label="Prijava">
        <RiUser3Line className="size-[22px]" />
      </Link>
    );
  }

  return (
    <div ref={omotac} className="relative">
      <button
        ref={dugme}
        type="button"
        className={`${className} ${otvoren ? "bg-paper-dark" : ""}`}
        aria-label={`Nalog: ${korisnik.ime}`}
        aria-expanded={otvoren}
        aria-controls="meni-naloga"
        onClick={() => setOtvoren((o) => !o)}
      >
        <RiUser3Line className="size-[22px]" />
        <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-crimson" />
      </button>

      {otvoren && (
        <div
          id="meni-naloga"
          className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-carbon/15 bg-snow shadow-lg"
        >
          <p className="border-b border-carbon/10 px-4 py-3 text-sm">
            <span className="block font-bold">
              {korisnik.ime} {korisnik.prezime}
            </span>
            <span className="block truncate text-carbon/60">{korisnik.email}</span>
          </p>
          <ul className="py-1 text-sm font-bold">
            {stavkeNaloga(korisnik.uloga).map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="block px-4 py-2.5 hover:bg-paper hover:text-wine">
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
