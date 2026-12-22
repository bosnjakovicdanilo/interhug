import type { BojaProizvoda } from "@/db/schema";

type IzborBojeProps = {
  nazivi: string[]; // boje u kojima proizvod postoji
  boje: BojaProizvoda[];
  izabrana: string;
  onIzbor: (boja: string) => void;
};

export function IzborBoje({ nazivi, boje, izabrana, onIzbor }: IzborBojeProps) {
  return (
    <div role="group" aria-label="Boja">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.1em]">
        Boja: <span className="font-medium normal-case tracking-normal">{izabrana}</span>
      </p>
      <div className="flex flex-wrap gap-2.5">
        {nazivi.map((b) => (
          <button
            key={b}
            type="button"
            aria-label={b}
            aria-pressed={b === izabrana}
            onClick={() => onIzbor(b)}
            className={`grid size-11 place-items-center rounded-full border-2 transition ${
              b === izabrana ? "border-carbon" : "border-transparent hover:border-carbon/30"
            }`}
          >
            <span
              className="size-8 rounded-full border border-carbon/20"
              style={{ backgroundColor: boje.find((x) => x.naziv === b)?.hex }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
