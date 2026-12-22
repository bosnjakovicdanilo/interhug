import Image from "next/image";
import Link from "next/link";
import { formatCena } from "@/lib/format";
import { linkPretrage } from "@/lib/pretraga";
import { brojProizvoda } from "@/lib/prodavnica";
import type { ProizvodUListi } from "@/shared/types";

export type Predlozi = { q: string; proizvodi: ProizvodUListi[]; ukupno: number };

type ListaPredlogaProps = {
  predlozi: Predlozi | null;
  izabran: number; // redni broj predloga izabranog strelicama, -1 ako nije nijedan
  onZatvori: () => void;
};

// Predlozi ispod polja za pretragu (zadatak 16).
export function ListaPredloga({ predlozi, izabran, onZatvori }: ListaPredlogaProps) {
  return (
    <>
      <p role="status" className="sr-only">
        {predlozi && (predlozi.ukupno ? `Pronađeno: ${brojProizvoda(predlozi.ukupno)}` : "Nema rezultata")}
      </p>

      <ul id="predlozi-pretrage" role="listbox" aria-label="Predlozi" hidden={!predlozi?.proizvodi.length} className="mt-3">
        {predlozi?.proizvodi.map((p, i) => (
          <li key={p.id} id={`predlog-${i}`} role="option" aria-selected={i === izabran}>
            <Link
              href={`/proizvodi/${p.slug}`}
              tabIndex={-1}
              onClick={onZatvori}
              className={`flex items-center gap-4 rounded-2xl p-2 hover:bg-paper-dark ${i === izabran ? "bg-paper-dark" : ""}`}
            >
              <span className="relative h-16 w-13 shrink-0 overflow-hidden rounded-xl bg-snow">
                <Image src={p.slika ?? "/brand/znak-crni.svg"} alt="" fill sizes="52px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{p.naziv}</span>
                <span className="block text-sm text-carbon/70">{p.kategorija.naziv}</span>
              </span>
              <span className="whitespace-nowrap font-bold">{formatCena(p.cena)}</span>
            </Link>
          </li>
        ))}
      </ul>

      {predlozi && predlozi.ukupno > 0 && (
        <Link
          href={linkPretrage(predlozi.q)}
          onClick={onZatvori}
          className="mt-2 block rounded-2xl px-2 py-3 text-center font-bold text-wine hover:bg-paper-dark"
        >
          Prikaži sve ({brojProizvoda(predlozi.ukupno)})
        </Link>
      )}
      {predlozi?.ukupno === 0 && (
        <p className="px-2 pb-2 pt-5 text-center text-carbon/70">Nema ničega za „{predlozi.q}“. Probaj „duks“ ili „majica“.</p>
      )}
    </>
  );
}
