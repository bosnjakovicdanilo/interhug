import Image from "next/image";

const RECI = ["Ljubi", "Voli", "Grli", "Ceni", "Pripadaj"];

// Pokretna traka ispod hero dela. Dve iste polovine, pa se kretanje nastavlja bez skoka.
export function Traka() {
  return (
    <div aria-hidden className="overflow-hidden bg-wine py-5 text-snow">
      <div className="flex w-max animate-traka motion-reduce:animate-none">
        {[0, 1].map((polovina) => (
          <div key={polovina} className="flex shrink-0 items-center">
            {[...RECI, ...RECI].map((rec, i) => (
              <span key={i} className="flex items-center gap-8 pr-8 text-3xl font-black uppercase sm:text-4xl">
                {rec}
                <Image src="/brand/znak-beli.svg" alt="" width={44} height={34} className="h-8 w-auto" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
