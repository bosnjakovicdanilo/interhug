import Link from "next/link";
import { SlikaProizvoda } from "@/components/shop/SlikaProizvoda";

const TRAKE = [
  { slug: "majice", naziv: "Majice", nagib: "-rotate-[2.5deg]", slike: ["tee-01-mamina-ljubav", "tee-02-ljubav", "tee-03-ljubi-voli-grli-ceni"] },
  { slug: "duksevi", naziv: "Duksevi", nagib: "", slike: ["hde-01-voli-me-ne-voli-me", "hde-03-beskraj", "hde-02-planeta"] },
  { slug: "dodaci", naziv: "Dodaci", nagib: "rotate-[2.5deg]", slike: ["cap-01-bre-volim-te", "bag-01-ti-i-ja-zauvek", "mug-01-ti-plus-ja"] },
];

// Kategorije kao trake iz foto-automata.
export function FotoAutomat() {
  return (
    <ul className="mx-auto grid max-w-[1000px] grid-cols-3 gap-[clamp(12px,6vw,96px)]">
      {TRAKE.map((t) => (
        <li key={t.slug}>
          <Link
            href={`/prodavnica/${t.slug}`}
            className={`group grid gap-[clamp(5px,0.8vw,10px)] bg-white px-[7%] pt-[7%] shadow-polaroid transition duration-300 hover:rotate-0 motion-reduce:transition-none ${t.nagib}`}
          >
            {t.slike.map((s) => (
              <SlikaProizvoda key={s} slika={`/images/proizvodi/${s}.jpg`} alt="" odnos={1.08} sizes="(min-width: 1080px) 260px, 28vw" />
            ))}
            <span className="pb-[0.65em] pt-[0.3em] text-center text-[clamp(17px,2.7vw,34px)] font-black uppercase leading-tight tracking-tight group-hover:text-wine">
              {t.naziv}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
