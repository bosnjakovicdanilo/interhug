import Image from "next/image";
import Link from "next/link";
import { RiInstagramLine, RiTiktokLine } from "@remixicon/react";
import { INSTAGRAM_PROFIL, TIKTOK_PROFIL } from "@/lib/drustvene-mreze";
import { SACUVANO } from "@/lib/uloge";

const drustveneMreze = [
  { href: INSTAGRAM_PROFIL || "https://www.instagram.com/", naziv: "Instagram", Ikonica: RiInstagramLine },
  { href: TIKTOK_PROFIL || "https://www.tiktok.com/", naziv: "TikTok", Ikonica: RiTiktokLine },
];

const odeljenja = [
  { href: "/prodavnica/majice", naziv: "Majice", slika: "/images/pocetna/detalj-grli.jpg" },
  { href: "/prodavnica/duksevi", naziv: "Duksevi", slika: "/images/pocetna/detalj-beskraj.jpg" },
  { href: "/prodavnica/dodaci", naziv: "Dodaci", slika: "/images/pocetna/detalj-bre-volim-te.jpg" },
  { href: "/kolekcije", naziv: "Kolekcije", slika: "/images/pocetna/polaroid-mamina-ljubav.jpg" },
];

const nalog = [
  { href: "/nalog", naziv: "Moj nalog" },
  { href: "/nalog/porudzbine", naziv: "Porudžbine" },
  { href: SACUVANO, naziv: "Sačuvano" },
  { href: "/nalog/kuponi", naziv: "Kuponi" },
  { href: "/korpa", naziv: "Korpa" },
];

const okvir = "mx-auto w-full max-w-[2200px] px-[var(--ivica-headera)]";

// Podnožje na istoj mreži kao ostatak sajta: poruka levo, prodavnica u slikama desno, a na dnu crvena traka kao na početnoj.
export function Footer() {
  return (
    <footer className="mt-16 border-t border-carbon/10">
      <div className={`${okvir} grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16`}>
        <div className="flex flex-col items-start gap-5">
          <p className="text-[clamp(34px,4.2vw,68px)] font-black uppercase leading-[0.89] tracking-[-0.03em]">
            Zagrli nekoga <span className="block text-wine">danas</span>
          </p>
          <p className="max-w-md text-carbon/75">
            Više od brenda. Zajednica ljudi povezanih zajedničkim vrednostima, bliskošću i željom da rastu zajedno.
          </p>
          <ul className="flex flex-wrap gap-2.5">
            {drustveneMreze.map(({ href, naziv, Ikonica }) => (
              <li key={naziv}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-carbon/20 bg-list px-4 text-sm font-bold transition hover:border-wine hover:text-wine"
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
                  <Link href={o.href} className="group block">
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-square">
                      <Image
                        src={o.slika}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 14vw, (min-width: 640px) 24vw, 46vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    </span>
                    <span className="mt-2.5 block font-black uppercase leading-none group-hover:text-wine">{o.naziv}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Nalog (podnožje)" className="border-t border-carbon/15 pt-3">
            <ul className="flex flex-wrap gap-x-7">
              {nalog.map((l) => (
                <li key={l.href} className={l.href === SACUVANO ? "samo-prijavljeni" : undefined}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-[15px] font-bold underline-offset-4 hover:text-wine hover:underline">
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
