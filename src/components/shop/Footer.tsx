import Image from "next/image";
import Link from "next/link";
import { RiInstagramLine, RiTiktokLine } from "@remixicon/react";
import { Crtez, type NazivCrteza } from "@/components/ui/Crtez";
import { INSTAGRAM_PROFIL, TIKTOK_PROFIL } from "@/lib/drustvene-mreze";
import { SACUVANO } from "@/lib/uloge";
import { LinijaFootera } from "./LinijaFootera";

const drustveneMreze = [
  { href: INSTAGRAM_PROFIL || "https://www.instagram.com/", naziv: "Instagram", Ikonica: RiInstagramLine },
  { href: TIKTOK_PROFIL || "https://www.tiktok.com/", naziv: "TikTok", Ikonica: RiTiktokLine },
];

const odeljenja: { href: string; naziv: string; crtez: NazivCrteza; nagib: string }[] = [
  { href: "/prodavnica/majice", naziv: "Majice", crtez: "majica", nagib: "-rotate-3" },
  { href: "/prodavnica/duksevi", naziv: "Duksevi", crtez: "duks", nagib: "rotate-2" },
  { href: "/prodavnica/dodaci", naziv: "Dodaci", crtez: "kapa", nagib: "-rotate-4" },
  { href: "/kolekcije", naziv: "Kolekcije", crtez: "srca", nagib: "rotate-3" },
];

const nalog = [
  { href: "/nalog", naziv: "Moj nalog" },
  { href: "/nalog/porudzbine", naziv: "Porudžbine" },
  { href: SACUVANO, naziv: "Sačuvano" },
  { href: "/nalog/kuponi", naziv: "Kuponi" },
  { href: "/korpa", naziv: "Korpa" },
];

const okvir = "mx-auto w-full max-w-[2200px] px-[var(--ivica-headera)]";

const dugme =
  "flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-carbon/20 bg-list px-4 text-sm font-bold transition-colors duration-200 hover:border-wine hover:bg-wine hover:text-snow";

// Podnožje na istoj mreži kao ostatak sajta: poruka levo, crteži odeljenja desno, gore linija sa srcem, a dole crvena traka kao na početnoj.
export function Footer() {
  return (
    <footer className="mt-16">
      <LinijaFootera />
      <div className={`${okvir} grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16`}>
        <div className="flex flex-col items-start gap-5">
          <p className="text-[clamp(34px,4.2vw,68px)] font-black uppercase leading-[0.89] tracking-[-0.03em]">
            Zagrli nekoga <span className="block text-wine">danas</span>
          </p>
          <p className="max-w-md text-carbon/75">
            Više od brenda. Zajednica ljudi povezanih zajedničkim vrednostima, bliskošću i željom da rastu zajedno.
          </p>
          <ul className="flex flex-wrap gap-2.5 lg:mt-auto">
            {drustveneMreze.map(({ href, naziv, Ikonica }) => (
              <li key={naziv}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={dugme}
                >
                  <Ikonica className="size-5" />
                  {naziv}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-8">
          <nav aria-label="Prodavnica (podnožje)">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              {odeljenja.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} className="group flex flex-col items-center gap-3 py-1 transition-colors duration-300 hover:text-wine">
                    <Crtez naziv={o.crtez} className={`w-full max-w-[150px] transition-transform duration-300 ease-out group-hover:scale-108 motion-reduce:transition-none ${o.nagib}`} />
                    <span className="font-black uppercase leading-none">{o.naziv}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Nalog (podnožje)">
            <ul className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap lg:justify-center">
              {nalog.map((l) => (
                <li key={l.href} className={l.href === SACUVANO ? "samo-prijavljeni" : "[html[data-prijavljen]_&]:last:col-span-2"}>
                  <Link href={l.href} className={dugme}>
                    {l.naziv}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="bg-wine text-snow">
        <div className={`${okvir} flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3`}>
          <p className="flex items-center gap-3 text-sm font-medium">
            <Image src="/brand/znak-beli.svg" alt="" width={36} height={28} className="h-auto w-9" />© 2026 Interhug
          </p>
          <p className="font-rukopis text-xl leading-none">Napravljeno sa ljubavlju u Srbiji</p>
        </div>
      </div>
    </footer>
  );
}
