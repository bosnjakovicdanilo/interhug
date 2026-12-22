import Image from "next/image";

const RECI = ["Ljubi", "Voli", "Grli", "Ceni", "Pripadaj"];

// Pokretna traka na dnu prvog ekrana. Dve iste polovine, pa se kretanje nastavlja bez skoka.
export function Traka() {
  return (
    <div aria-hidden className="relative z-10 h-[clamp(58px,9.5svh,84px)] shrink-0 overflow-hidden bg-wine text-snow">
      <div className="flex h-full w-max animate-traka items-center motion-reduce:animate-none">
        {[0, 1].map((polovina) => (
          <div key={polovina} className="flex shrink-0 items-center">
            {[...RECI, ...RECI].map((rec, i) => (
              <span key={i} className="flex items-center gap-8 pr-8 text-[clamp(24px,4.2svh,36px)] font-black uppercase">
                {rec}
                <Image src="/brand/znak-beli.svg" alt="" width={44} height={34} className="h-[1em] w-auto" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
