import Link from "next/link";
import { linkProdavnice, type StanjeFiltera } from "@/lib/prodavnica";

type PaginacijaProps = {
  kategorija?: string;
  stanje: StanjeFiltera;
  strana: number;
  ukupnoStrana: number;
};

export function Paginacija({ kategorija, stanje, strana, ukupnoStrana }: PaginacijaProps) {
  if (ukupnoStrana <= 1) return null;

  return (
    <nav aria-label="Strane" className="mt-12">
      <ul className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: ukupnoStrana }, (_, i) => i + 1).map((broj) => (
          <li key={broj}>
            <Link
              href={linkProdavnice(kategorija, stanje, broj)}
              aria-label={`Strana ${broj}`}
              aria-current={broj === strana ? "page" : undefined}
              className={`grid size-11 place-items-center rounded-full text-sm font-bold transition ${
                broj === strana ? "bg-carbon text-snow" : "hover:bg-paper-dark"
              }`}
            >
              {broj}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
