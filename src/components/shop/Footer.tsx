import Image from "next/image";
import Link from "next/link";
import { RiInstagramLine, RiTiktokLine } from "@remixicon/react";
import { INSTAGRAM_PROFIL, TIKTOK_PROFIL } from "@/lib/drustvene-mreze";

const drustveneMreze = [
  { href: INSTAGRAM_PROFIL || "https://www.instagram.com/", naziv: "Instagram", Ikonica: RiInstagramLine },
  { href: TIKTOK_PROFIL || "https://www.tiktok.com/", naziv: "TikTok", Ikonica: RiTiktokLine },
];

const kolone = [
  {
    naslov: "Prodavnica",
    linkovi: [
      { href: "/prodavnica/majice", naziv: "Majice" },
      { href: "/prodavnica/duksevi", naziv: "Duksevi" },
      { href: "/prodavnica/dodaci", naziv: "Dodaci" },
      { href: "/kolekcije", naziv: "Kolekcije" },
    ],
  },
  {
    naslov: "Nalog",
    linkovi: [
      { href: "/prijava", naziv: "Prijava" },
      { href: "/nalog", naziv: "Moj nalog" },
      { href: "/lista-zelja", naziv: "Lista želja" },
      { href: "/korpa", naziv: "Korpa" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 bg-carbon text-snow">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <Image src="/brand/znak-beli.svg" alt="Interhug" width={84} height={66} className="mb-5 h-auto w-[84px]" />
            <p className="max-w-xs text-snow/70">
              Više od brenda. Zajednica ljudi povezanih zajedničkim vrednostima, bliskošću i željom da rastu zajedno.
            </p>
            <div className="mt-5 flex gap-2">
              {drustveneMreze.map(({ href, naziv, Ikonica }) => (
                <a
                  key={naziv}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={naziv}
                  className="grid size-11 place-items-center rounded-full border border-snow/20 transition hover:border-old-rose hover:text-old-rose"
                >
                  <Ikonica className="size-5" />
                </a>
              ))}
            </div>
          </div>

          {kolone.map((kolona) => (
            <div key={kolona.naslov}>
              <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-snow/50">{kolona.naslov}</h2>
              <ul className="grid gap-2.5">
                {kolona.linkovi.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition hover:text-old-rose">
                      {l.naziv}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div id="newsletter">
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-snow/50">Newsletter</h2>
            <p className="text-snow/70">Prvi saznaj za nove kolekcije i kupone.</p>
            {/* Ovde ide Nikolina forma za prijavu na newsletter (zadatak 33) */}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-snow/15 pt-6 text-sm text-snow/50 sm:flex-row sm:justify-between">
          <span>© 2026 Interhug. Sva prava zadržana.</span>
          <span>Napravljeno sa ljubavlju u Srbiji</span>
        </div>
      </div>
    </footer>
  );
}
