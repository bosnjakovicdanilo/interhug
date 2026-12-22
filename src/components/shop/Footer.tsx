import Image from "next/image";
import Link from "next/link";
import { RiInstagramLine, RiTiktokLine } from "@remixicon/react";
import { INSTAGRAM_PROFIL, TIKTOK_PROFIL } from "@/lib/drustvene-mreze";
import { SACUVANO } from "@/lib/uloge";

const drustveneMreze = [
  { href: INSTAGRAM_PROFIL || "https://www.instagram.com/", naziv: "Instagram", Ikonica: RiInstagramLine },
  { href: TIKTOK_PROFIL || "https://www.tiktok.com/", naziv: "TikTok", Ikonica: RiTiktokLine },
];

const prodavnica = [
  { href: "/prodavnica", naziv: "Svi proizvodi" },
  { href: "/prodavnica/majice", naziv: "Majice" },
  { href: "/prodavnica/duksevi", naziv: "Duksevi" },
  { href: "/prodavnica/dodaci", naziv: "Dodaci" },
  { href: "/kolekcije", naziv: "Kolekcije" },
];

const nalog = [
  { href: "/nalog", naziv: "Moj nalog" },
  { href: "/nalog/porudzbine", naziv: "Porudžbine" },
  { href: SACUVANO, naziv: "Sačuvano" },
  { href: "/nalog/kuponi", naziv: "Kuponi" },
  { href: "/korpa", naziv: "Korpa" },
];

const okvir = "mx-auto w-full max-w-[2200px] px-[var(--ivica-headera)]";

function Linkovi({ naziv, linkovi }: { naziv: string; linkovi: typeof prodavnica }) {
  return (
    <nav aria-label={`${naziv} (podnožje)`}>
      <h2 className="mb-2 text-sm font-black uppercase tracking-[0.08em] text-wine">{naziv}</h2>
      <ul>
        {linkovi.map((l) => (
          <li key={l.href} className={l.href === SACUVANO ? "samo-prijavljeni" : undefined}>
            <Link href={l.href} className="inline-flex min-h-9 items-center font-medium underline-offset-4 hover:text-wine hover:underline">
              {l.naziv}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Podnožje na istoj mreži kao ostatak sajta: poruka levo, linkovi desno, a na dnu crvena traka kao na početnoj.
export function Footer() {
  return (
    <footer className="mt-16 border-t border-carbon/10">
      <div className={`${okvir} grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.5fr_1fr] lg:gap-16`}>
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

        <div className="grid grid-cols-2 gap-8 lg:justify-self-end lg:gap-24">
          <Linkovi naziv="Prodavnica" linkovi={prodavnica} />
          <Linkovi naziv="Nalog" linkovi={nalog} />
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
