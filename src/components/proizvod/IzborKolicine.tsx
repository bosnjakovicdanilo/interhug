import { RiAddLine, RiSubtractLine } from "@remixicon/react";

type IzborKolicineProps = {
  kolicina: number;
  najvise: number;
  onPromena: (kolicina: number) => void;
  zbijeno?: boolean;
};

export function IzborKolicine({ kolicina, najvise, onPromena, zbijeno }: IzborKolicineProps) {
  const dugme = `grid h-12 place-items-center rounded-full disabled:opacity-30 ${zbijeno ? "w-12 max-sm:w-10" : "w-12"}`;

  return (
    <div role="group" aria-label="Količina" className="flex shrink-0 items-center rounded-full border-[1.5px] border-carbon">
      <button
        type="button"
        aria-label="Smanji količinu"
        disabled={kolicina <= 1}
        onClick={() => onPromena(kolicina - 1)}
        className={dugme}
      >
        <RiSubtractLine className="size-4" />
      </button>
      <span aria-live="polite" className="w-6 text-center font-bold tabular-nums">
        {kolicina}
      </span>
      <button
        type="button"
        aria-label="Povećaj količinu"
        disabled={kolicina >= najvise}
        onClick={() => onPromena(kolicina + 1)}
        className={dugme}
      >
        <RiAddLine className="size-4" />
      </button>
    </div>
  );
}
