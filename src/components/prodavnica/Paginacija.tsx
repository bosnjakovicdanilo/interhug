import Link from "next/link";

type PaginacijaProps = {
  strana: number;
  ukupnoStrana: number;
  link: (strana: number) => string;
};

export function Paginacija({ strana, ukupnoStrana, link }: PaginacijaProps) {
  if (ukupnoStrana <= 1) return null;

  return (
    <nav aria-label="Strane" className="mt-12">
      <ul className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: ukupnoStrana }, (_, i) => i + 1).map((broj) => (
          <li key={broj}>
            <Link
              href={link(broj)}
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
