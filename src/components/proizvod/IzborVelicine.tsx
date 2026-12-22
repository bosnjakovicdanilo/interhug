import type { VarijantaProizvoda } from "@/shared/types";

type IzborVelicineProps = {
  varijante: VarijantaProizvoda[]; // sve veličine u izabranoj boji
  izabrana?: string; // id varijante
  onIzbor: (velicina: string) => void;
};

export function IzborVelicine({ varijante, izabrana, onIzbor }: IzborVelicineProps) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {varijante.map((v) => (
        <button
          key={v.id}
          type="button"
          disabled={v.zaliha === 0}
          aria-pressed={v.id === izabrana}
          aria-label={v.zaliha === 0 ? `${v.velicina}, rasprodato` : v.velicina}
          onClick={() => onIzbor(v.velicina)}
          className={`h-13 rounded-xl border-[1.5px] px-1 font-bold transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
            v.id === izabrana ? "border-carbon bg-carbon text-snow" : "border-carbon/20 enabled:hover:border-carbon"
          }`}
        >
          {v.velicina}
        </button>
      ))}
    </div>
  );
}
