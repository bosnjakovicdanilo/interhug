import Image from "next/image";
import { ButtonLink } from "@/components/ui";
import { Traka } from "./Traka";

const dugme = "hero-dugme px-2.5! text-[clamp(13px,3.5cqw,15px)]! tracking-[0.04em]!";

// Prvi ekran: naslov, dugmad i dva duksa u zagrljaju koji izlaze iz crvene trake.
// Visina je tačno jedan ekran bez headera, pa se traka uvek vidi na dnu. Mere su u globals.css (.hero-*).
export function Hero() {
  return (
    <section className="hero">
      <div className="hero-bina">
        <div aria-hidden className="zraci" />
        <div className="hero-sadrzaj">
          <h1 className="hero-naslov font-black uppercase">
            Zagrljaj <span>koji se nosi</span>
          </h1>
          <div className="hero-dugmad">
            <ButtonLink href="/prodavnica" className={dugme}>
              Pogledaj ponudu
            </ButtonLink>
            <ButtonLink href="#prica" varijanta="secondary" className={dugme}>
              Naša priča
            </ButtonLink>
          </div>
          <Image
            src="/images/pocetna/zagrljaj.webp"
            alt="Dva bordo Interhug duksa u zagrljaju"
            width={667}
            height={785}
            preload
            fetchPriority="high"
            sizes="(max-aspect-ratio: 1/1) 92vw, 40vw"
            className="hero-zagrljaj"
          />
        </div>
      </div>
      <Traka />
    </section>
  );
}
