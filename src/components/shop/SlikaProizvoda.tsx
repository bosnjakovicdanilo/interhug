import Image from "next/image";
import { polozajSlike } from "@/lib/okviri-slika";

type SlikaProps = {
  slika: string;
  alt: string;
  sizes: string;
  odnos?: number; // širina / visina okvira
  ucitaj?: "prva" | "vidljiva"; // odmah, bez odlaganja; „prva“ je najvažnija slika na ekranu
  className?: string;
};

// Fotografija proizvoda u okviru, sa komadom tačno na sredini.
export function SlikaProizvoda({ slika, alt, sizes, odnos = 4 / 5, ucitaj, className = "" }: SlikaProps) {
  const polozaj = polozajSlike(slika, odnos);
  const zajednicko = {
    src: slika,
    alt,
    sizes,
    loading: ucitaj ? ("eager" as const) : ("lazy" as const),
    fetchPriority: ucitaj === "prva" ? ("high" as const) : undefined,
  };

  return (
    <span className={`relative block overflow-hidden bg-foto ${className}`} style={{ aspectRatio: odnos }}>
      <span className="absolute inset-0 transition duration-500 group-hover:scale-104">
        {polozaj ? (
          <Image {...zajednicko} alt={alt} width={1200} height={1600} style={polozaj} className="absolute h-auto max-w-none" />
        ) : (
          <Image {...zajednicko} alt={alt} fill className={slika.endsWith(".svg") ? "object-contain p-[12%]" : "object-cover"} />
        )}
      </span>
    </span>
  );
}
