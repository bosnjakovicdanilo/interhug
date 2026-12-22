import { RiAddLine, RiSubtractLine } from "@remixicon/react";

type IzborKolicineProps = {
  kolicina: number;
  najvise: number;
  onPromena: (kolicina: number) => void;
};

export function IzborKolicine({ kolicina, najvise, onPromena }: IzborKolicineProps) {
  return (
    <div role="group" aria-label="Količina" className="flex shrink-0 items-center rounded-full border-[1.5px] border-carbon">
      <button
        type="button"
        aria-label="Smanji količinu"
        disabled={kolicina <= 1}
        onClick={() => onPromena(kolicina - 1)}
        className="grid size-12 place-items-center rounded-full disabled:opacity-30"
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
        className="grid size-12 place-items-center rounded-full disabled:opacity-30"
      >
        <RiAddLine className="size-4" />
      </button>
    </div>
  );
}
