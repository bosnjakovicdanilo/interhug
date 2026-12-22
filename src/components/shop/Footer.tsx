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
  { href: "/prodavnica/majice", naziv: "Majice" },
  { href: "/prodavnica/duksevi", naziv: "Duksevi" },
  { href: "/prodavnica/dodaci", naziv: "Dodaci" },
  { href: "/kolekcije", naziv: "Kolekcije" },
];

const nalog = [
  { href: "/prijava", naziv: "Prijava" },
  { href: "/nalog", naziv: "Moj nalog" },
  { href: SACUVANO, naziv: "Sačuvano" },
  { href: "/korpa", naziv: "Korpa" },
];

function Linkovi({ naziv, linkovi }: { naziv: string; linkovi: typeof prodavnica }) {
  return (
    <nav aria-label={`${naziv} (podnožje)`}>
      <ul className="grid gap-0.5">
        {linkovi.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-flex min-h-10 items-center underline-offset-4 hover:underline">
              {l.naziv}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 bg-carbon text-center text-snow">
      <div aria-hidden className="pruge" />
      <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-8 px-4 pb-9 pt-12 sm:px-6 sm:pt-20 md:grid-cols-[1fr_minmax(260px,1.2fr)_1fr] lg:px-10">
        <Linkovi naziv="Prodavnica" linkovi={prodavnica} />
        <div className="order-first col-span-2 md:order-none md:col-span-1">
          <Image src="/brand/znak-beli.svg" alt="Interhug" width={96} height={75} className="mx-auto mb-5 h-auto w-24" />
          <p className="mx-auto max-w-sm text-balance text-snow/75">
            Više od brenda. Zajednica ljudi povezanih zajedničkim vrednostima, bliskošću i željom da rastu zajedno.
          </p>
          <div className="mt-3.5 flex justify-center gap-1">
            {drustveneMreze.map(({ href, naziv, Ikonica }) => (
              <a
                key={naziv}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={naziv}
                className="grid size-11 place-items-center rounded-full transition hover:bg-snow/15"
              >
                <Ikonica className="size-6" />
              </a>
            ))}
          </div>
        </div>
        <Linkovi naziv="Nalog" linkovi={nalog} />
      </div>
      <p className="px-4 pb-7 pt-5 text-sm text-snow/65">© 2026 Interhug. Napravljeno sa ljubavlju u Srbiji.</p>
    </footer>
  );
}
