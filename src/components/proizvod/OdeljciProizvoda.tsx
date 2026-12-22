import type { ReactNode } from "react";
import { PODACI } from "@/lib/chatbot";
import { formatCena } from "@/lib/format";
import { CENA_DOSTAVE } from "@/lib/placanje";

function Odeljak({ naslov, otvoren, zbijeno, children }: { naslov: string; otvoren?: boolean; zbijeno?: boolean; children: ReactNode }) {
  return (
    // U prozoru je otvoren najviše jedan odeljak, da osnovni deo ostane na ekranu
    <details open={otvoren} name={zbijeno ? "odeljci-proizvoda" : undefined} className={`group border-b border-carbon/15 ${zbijeno ? "py-2" : "py-4"}`}>
      <summary className={`flex cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden ${zbijeno ? "text-[15px]" : ""}`}>
        {naslov}
        <span aria-hidden className="text-xl leading-none transition group-open:rotate-45">+</span>
      </summary>
      <div className={`flex flex-col gap-2 text-carbon/75 ${zbijeno ? "mt-2 text-[15px]" : "mt-3"}`}>{children}</div>
    </details>
  );
}

type OdeljciProps = {
  proizvod: { opis: string; materijal: string | null; varijante: { velicina: string }[] };
  zbijeno?: boolean; // u prozoru: sve skupljeno, sa manjim razmacima
};

// Priča, materijal i dostava, kao delovi koji se otvaraju na klik.
export function OdeljciProizvoda({ proizvod: p, zbijeno }: OdeljciProps) {
  const jeTekstil = p.varijante.some((v) => v.velicina !== "UNI");
  return (
    <div className="border-t border-carbon/15">
      <Odeljak naslov="Priča" otvoren={!zbijeno} zbijeno={zbijeno}>
        <p>{p.opis}</p>
      </Odeljak>
      {(p.materijal || jeTekstil) && (
        <Odeljak naslov={jeTekstil ? "Materijal i nega" : "Materijal"} zbijeno={zbijeno}>
          {p.materijal && <p>{p.materijal}</p>}
          {jeTekstil && <p>Peri na 30 °C, okrenuto na naličje. Bez izbeljivača i bez sušenja u mašini.</p>}
        </Odeljak>
      )}
      <Odeljak naslov="Dostava i povraćaj" zbijeno={zbijeno}>
        <p>
          Dostava je {formatCena(CENA_DOSTAVE)} i stiže za {PODACI.dostavaRok}.
        </p>
        <p>Proizvod možeš da vratiš ili zameniš u roku od {PODACI.rokZaPovracaj} od prijema, ako je nenošen i sa etiketom.</p>
      </Odeljak>
    </div>
  );
}
