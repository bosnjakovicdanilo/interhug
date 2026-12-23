import Image from "next/image";
import { ButtonLink } from "@/components/ui";
import { Traka } from "./Traka";

const dugme = "hero-dugme px-2.5! text-[clamp(13px,calc(0.145*var(--f)),20px)]! tracking-[0.04em]!";

// Prvi ekran: levo naslov i dugmad, desno dva duksa u zagrljaju koji izlaze iz crvene trake.
// Visina je tačno jedan ekran bez headera, pa se traka uvek vidi na dnu. Mere su u globals.css (.hero-*).
export function Hero() {
  return (
    <section className="hero">
      <div className="hero-bina">
        <div className="hero-sadrzaj">
          <div className="hero-tekst">
            <h1 className="hero-naslov font-black uppercase">
              <span>Zagrljaj </span>
              <span>koji se </span>
              <span>nosi</span>
            </h1>
            <div className="hero-dugmad">
              <ButtonLink href="/prodavnica" className={dugme}>
                Pogledaj ponudu
              </ButtonLink>
              <ButtonLink href="#prica" varijanta="secondary" className={dugme}>
                Naša priča
              </ButtonLink>
            </div>
          </div>
          <Image
            src="/images/pocetna/zagrljaj-veliki.webp"
            alt="Dva bordo Interhug duksa u zagrljaju"
            width={1667}
            height={1962}
            preload
            fetchPriority="high"
            sizes="(max-aspect-ratio: 1/1) 92vw, 46vw"
            className="hero-zagrljaj"
          />
        </div>
      </div>
      <Traka />
    </section>
  );
}
