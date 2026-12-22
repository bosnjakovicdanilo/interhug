import type { VarijantaProizvoda } from "@/shared/types";

type IzborVelicineProps = {
  varijante: VarijantaProizvoda[]; // sve veličine u izabranoj boji
  izabrana?: string; // id varijante
  onIzbor: (velicina: string) => void;
  zbijeno?: boolean;
};

export function IzborVelicine({ varijante, izabrana, onIzbor, zbijeno }: IzborVelicineProps) {
  return (
    <div className={`grid gap-2 ${zbijeno ? "grid-cols-6" : "grid-cols-3 sm:grid-cols-6"}`}>
      {varijante.map((v) => (
        <button
          key={v.id}
          type="button"
          disabled={v.zaliha === 0}
          aria-pressed={v.id === izabrana}
          aria-label={v.zaliha === 0 ? `${v.velicina}, rasprodato` : v.velicina}
          onClick={() => onIzbor(v.velicina)}
          className={`${zbijeno ? "h-11 min-w-0 whitespace-nowrap" : "h-13"} rounded-xl border-[1.5px] px-1 font-bold transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
            v.id === izabrana ? "border-carbon bg-carbon text-snow" : "border-carbon/20 enabled:hover:border-carbon"
          }`}
        >
          {v.velicina}
        </button>
      ))}
    </div>
  );
}
