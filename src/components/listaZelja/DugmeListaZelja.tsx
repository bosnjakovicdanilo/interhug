"use client";

import { RiHeart3Fill, RiHeart3Line } from "@remixicon/react";
import { useListaZelja } from "./ListaZeljaProvider";

type Props = {
  slug: string;
  // "ikonica": okruglo dugme sa srcem (kartica proizvoda), "okruglo": veće dugme sa okvirom
  // (stranica proizvoda, pored „Dodaj u korpu“), "dugme": dugme sa tekstom
  prikaz?: "ikonica" | "okruglo" | "dugme";
  className?: string;
};

// Srce za listu želja (zadatak 24). Radi samo od sebe: zna da li je proizvod na listi.
// Gostu se ne prikazuje. Ako prijava istekne dok je stranica otvorena, klik vodi na prijavu i posle nje doda proizvod.
//   <DugmeListaZelja slug={proizvod.slug} />
//   <DugmeListaZelja slug={proizvod.slug} prikaz="okruglo" />
export function DugmeListaZelja({ slug, prikaz = "ikonica", className = "" }: Props) {
  const { ima, prebaci } = useListaZelja();
  const naListi = ima(slug);
  const Srce = naListi ? RiHeart3Fill : RiHeart3Line;

  if (prikaz === "dugme") {
    return (
      <button
        type="button"
        onClick={() => prebaci(slug)}
        aria-pressed={naListi}
        className={`samo-prijavljeni inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-carbon px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] transition hover:border-wine hover:text-wine ${className}`}
      >
        <Srce className={`size-5 ${naListi ? "text-crimson" : ""}`} />
        {naListi ? "Sačuvano" : "Sačuvaj"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => prebaci(slug)}
      aria-pressed={naListi}
      aria-label={naListi ? "Ukloni iz sačuvanih" : "Sačuvaj proizvod"}
      className={`samo-prijavljeni grid shrink-0 place-items-center rounded-full transition ${
        prikaz === "okruglo" ? "size-[52px] border-[1.5px] border-carbon hover:border-wine" : "size-10 bg-white hover:scale-110"
      } ${className}`}
    >
      <Srce className={`size-5 ${naListi ? "text-crimson" : "text-wine"}`} />
    </button>
  );
}
