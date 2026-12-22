import Image from "next/image";
import { Polaroid } from "@/components/shop/Polaroid";

const PRICE = [
  {
    slug: "bag-01-ti-i-ja-zauvek",
    naslov: "Ti i ja, zauvek",
    slika: "/images/pocetna/polaroid-ti-i-ja.jpg",
    alt: "Fotografija dvoje starijih ljudi u zagrljaju, u čipkanom srcu",
    tekst: "Karta as srce, a u srcu dvoje ljudi koji se grle posle mnogo zajedničkih godina.",
    izgled: "-rotate-3 text-[28px] md:text-[clamp(20px,2.3vw,32px)]",
  },
  {
    slug: "tee-01-mamina-ljubav",
    naslov: "Mamina ljubav",
    slika: "/images/pocetna/polaroid-mamina-ljubav.jpg",
    alt: "Porodična fotografija i crveni rukopis Mamina ljubav je neprevaziđena",
    tekst: "Stara porodična fotografija i jedna rečenica za koju svi znamo da je istinita. Za prvi zagrljaj koji smo upoznali.",
    izgled: "text-[28px] md:text-[clamp(24px,2.9vw,40px)]",
  },
  {
    slug: "hde-01-voli-me-ne-voli-me",
    naslov: "Voli me, ne voli me",
    slika: "/images/pocetna/polaroid-voli-me.jpg",
    alt: "Crveni cvet između natpisa Voli me i Ne voli me",
    tekst: "Igra iz detinjstva: kidaš latice i čekaš odgovor. Kao kod prvih simpatija.",
    izgled: "rotate-3 text-[28px] md:text-[clamp(20px,2.3vw,32px)]",
  },
];

export function PriceOKomadima() {
  return (
    <ul className="grid justify-items-center gap-11 text-center md:grid-cols-[1fr_1.22fr_1fr] md:items-end md:gap-[clamp(24px,4.5vw,72px)]">
      {PRICE.map((p) => (
        <li key={p.slug} className="w-[min(78vw,330px)] md:w-full">
          <Polaroid href={`/proizvodi/${p.slug}`} natpis={p.naslov} className={p.izgled}>
            <Image src={p.slika} alt={p.alt} width={840} height={840} sizes="(min-width: 768px) 32vw, 78vw" className="h-auto w-full" />
          </Polaroid>
          <p className="mx-auto mt-7 max-w-[32ch] text-balance text-carbon/70 md:min-h-[6.2em]">{p.tekst}</p>
        </li>
      ))}
    </ul>
  );
}
