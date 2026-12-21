import Image from "next/image";
import Link from "next/link";

type PricaProps = {
  href: string;
  sifra: string;
  naslov: string;
  tekst: string;
  slika: string;
  alt: string;
};

export function PricaProizvoda({ href, sifra, naslov, tekst, slika, alt }: PricaProps) {
  return (
    <Link href={href} className="group flex flex-col overflow-hidden rounded-3xl bg-snow">
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-square">
        <Image
          src={slika}
          alt={alt}
          fill
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, calc(100vw - 2rem)"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-wine">{sifra}</p>
        <h3 className="text-3xl font-black uppercase leading-none sm:text-4xl">{naslov}</h3>
        <p className="text-carbon/75">{tekst}</p>
        <span className="mt-auto pt-2 font-bold underline underline-offset-4 group-hover:text-wine">Pogledaj proizvod</span>
      </div>
    </Link>
  );
}
