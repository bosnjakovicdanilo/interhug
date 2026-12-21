"use client";

import Image from "next/image";
import Link from "next/link";
import { RiHeart3Fill, RiHeart3Line } from "@remixicon/react";
import { Badge } from "@/components/ui/Badge";
import { RatingStars } from "@/components/ui/RatingStars";
import { DugmeListaZelja } from "@/components/listaZelja/DugmeListaZelja";
import { formatCena } from "@/lib/format";

// Samo polja koja kartici trebaju. Pun model proizvoda je u Nikolinom db/schema/katalog.ts (zadatak 4).
export type ProductCardProizvod = {
  slug: string;
  naziv: string;
  cena: number;
  slika: string;
  kolekcija?: string; // npr. "TEE 01"
  podnaslov?: string; // npr. "Unisex majica"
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
  const href = `/proizvodi/${proizvod.slug}`;

  return (
    <article className="group relative">
      <Link href={href} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-dark">
          <Image
            src={proizvod.slika}
            alt={proizvod.naziv}
            fill
            sizes="(min-width: 1280px) 290px, (min-width: 1024px) 25vw, 50vw"
            loading={slika ? "eager" : "lazy"}
            fetchPriority={slika === "prva" ? "high" : undefined}
            className={`transition duration-500 group-hover:scale-105 ${
              proizvod.slika.endsWith(".svg") ? "object-contain p-4" : "object-cover"
            }`}
          />
          {proizvod.kolekcija && <Badge className="absolute left-3 top-3">{proizvod.kolekcija}</Badge>}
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
        <div className="flex flex-col gap-1 px-0.5 pt-3.5 sm:flex-row sm:justify-between sm:gap-3">
          <div>
            <h3 className="text-base font-bold leading-tight">{proizvod.naziv}</h3>
            {proizvod.podnaslov && <p className="text-sm text-carbon/70">{proizvod.podnaslov}</p>}
            {proizvod.prosecnaOcena !== undefined && (
              <div className="mt-1">
                <RatingStars ocena={proizvod.prosecnaOcena} brojRecenzija={proizvod.brojRecenzija} />
              </div>
            )}
          </div>
          <p className="whitespace-nowrap font-bold">{formatCena(proizvod.cena)}</p>
        </div>
      </Link>

      {/* Bez onToggleWish srce samo radi sa listom želja prijavljenog kupca (zadatak 24) */}
      {!onToggleWish ? (
        <DugmeListaZelja slug={proizvod.slug} className="absolute right-2.5 top-2.5" />
      ) : (
        <button
          type="button"
          onClick={() => onToggleWish(proizvod.slug)}
          aria-pressed={wished}
          aria-label={wished ? "Ukloni sa liste želja" : "Dodaj na listu želja"}
          className="absolute right-2.5 top-2.5 grid size-10 place-items-center rounded-full bg-snow transition hover:scale-110"
        >
          {wished ? <RiHeart3Fill className="size-5 text-crimson" /> : <RiHeart3Line className="size-5 text-wine" />}
        </button>
      )}
    </article>
  );
}
