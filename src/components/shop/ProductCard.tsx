"use client";

import Link from "next/link";
import { useContext } from "react";
import { RiHeart3Fill, RiHeart3Line } from "@remixicon/react";
import { Badge } from "@/components/ui/Badge";
import { RatingStars } from "@/components/ui/RatingStars";
import { DugmeListaZelja } from "@/components/listaZelja/DugmeListaZelja";
import { formatCena } from "@/lib/format";
import { UProzoru } from "@/components/proizvod/ListanjeProizvoda";
import { SlikaProizvoda } from "./SlikaProizvoda";

// Samo polja koja kartici trebaju. Pun model proizvoda je u Nikolinom db/schema/katalog.ts (zadatak 4).
export type ProductCardProizvod = {
  slug: string;
  naziv: string;
  cena: number;
  slika: string;
  novo?: boolean;
  rasprodato?: boolean;
  prosecnaOcena?: number;
  brojRecenzija?: number;
};

type ProductCardProps = {
  proizvod: ProductCardProizvod;
  // Lista želja (zadatak 24): bez ovih props-a kartica sama koristi listu želja prijavljenog kupca.
  wished?: boolean;
  onToggleWish?: (slug: string) => void;
  // Slika se učitava odmah: „prva“ je najvažnija slika na ekranu, „vidljiva“ je u istom redu sa njom (zadatak 37).
  slika?: "prva" | "vidljiva";
};

export function ProductCard({ proizvod, wished = false, onToggleWish, slika }: ProductCardProps) {
  const uProzoru = useContext(UProzoru);
  const href = `/proizvodi/${proizvod.slug}`;

  return (
    <article className="group relative">
      <Link href={href} replace={uProzoru} scroll={false} className="block text-center">
        <div className="relative overflow-hidden rounded-2xl">
          <SlikaProizvoda
            slika={proizvod.slika}
            alt={proizvod.naziv}
            sizes="(min-width: 1280px) 330px, (min-width: 1024px) 28vw, (min-width: 768px) 38vw, 56vw"
            ucitaj={slika}
          />
          {proizvod.rasprodato && (
            <Badge ton="carbon" className="absolute bottom-3 left-3">
              Rasprodato
            </Badge>
          )}
          {proizvod.novo && !proizvod.rasprodato && (
            <Badge ton="crimson" className="absolute bottom-3 left-3">
              Novo
            </Badge>
          )}
        </div>
        <h3 className="mt-3.5 text-balance text-[15px] font-black uppercase leading-tight sm:text-base">{proizvod.naziv}</h3>
        <p className="mt-0.5 text-carbon/70">{formatCena(proizvod.cena)}</p>
        {proizvod.prosecnaOcena !== undefined && (
          <div className="mt-1 flex justify-center">
            <RatingStars ocena={proizvod.prosecnaOcena} brojRecenzija={proizvod.brojRecenzija} />
          </div>
        )}
      </Link>

      {/* Bez onToggleWish srce samo radi sa listom želja prijavljenog kupca (zadatak 24) */}
      {!onToggleWish ? (
        <DugmeListaZelja slug={proizvod.slug} className="absolute right-2.5 top-2.5" />
      ) : (
        <button
          type="button"
          onClick={() => onToggleWish(proizvod.slug)}
          aria-pressed={wished}
          aria-label={wished ? "Ukloni iz sačuvanih" : "Sačuvaj proizvod"}
          className="absolute right-2.5 top-2.5 grid size-10 place-items-center rounded-full bg-snow transition hover:scale-110"
        >
          {wished ? <RiHeart3Fill className="size-5 text-crimson" /> : <RiHeart3Line className="size-5 text-wine" />}
        </button>
      )}
    </article>
  );
}
