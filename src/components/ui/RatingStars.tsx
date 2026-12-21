"use client";

import { RiStarFill, RiStarHalfFill, RiStarLine } from "@remixicon/react";

type RatingStarsProps = {
  ocena: number; // 0 do 5, može i decimalno (npr. prosek 4.5)
  brojRecenzija?: number;
  onChange?: (ocena: number) => void; // ako postoji, zvezdice su klikabilne (pisanje recenzije)
  velicina?: "sm" | "md";
};

export function RatingStars({ ocena, brojRecenzija, onChange, velicina = "sm" }: RatingStarsProps) {
  const klasa = velicina === "sm" ? "size-4" : "size-6";

  const zvezdice = [1, 2, 3, 4, 5].map((i) => {
    const Ikonica = ocena >= i ? RiStarFill : ocena >= i - 0.5 ? RiStarHalfFill : RiStarLine;
    if (!onChange) return <Ikonica key={i} className={`${klasa} text-crimson`} aria-hidden />;
    return (
      <button key={i} type="button" onClick={() => onChange(i)} aria-label={`Ocena ${i} od 5`} className="transition hover:scale-110">
        <Ikonica className={`${klasa} text-crimson`} />
      </button>
    );
  });

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex" role={onChange ? "radiogroup" : "img"} aria-label={`Ocena ${ocena.toFixed(1)} od 5`}>
        {zvezdice}
      </div>
      {brojRecenzija !== undefined && <span className="text-sm text-carbon/60">({brojRecenzija})</span>}
    </div>
  );
}
