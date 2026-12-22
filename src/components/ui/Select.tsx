import { useId, type ComponentProps } from "react";
import { RiArrowDownSLine } from "@remixicon/react";
import { poljeKlase, type VelicinaPolja } from "./polje";

type Opcija = { vrednost: string; naziv: string };

type SelectProps = ComponentProps<"select"> & {
  label?: string;
  greska?: string;
  opcije: Opcija[];
  prazno?: string;
  velicina?: VelicinaPolja;
};

// Otvorena lista izgleda kao meni naloga (klasa .padajuca-lista u globals.css).
// Browser koji to ne podržava prikazuje svoju običnu listu.
export function Select({ label, greska, opcije, prazno, velicina, id, className = "", ...props }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const greskaId = `${selectId}-greska`;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-bold">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={greska ? true : undefined}
          aria-describedby={greska ? greskaId : undefined}
          className={`padajuca-lista pr-10! ${poljeKlase({ greska: !!greska, velicina })}`}
          {...props}
        >
          {prazno && <option value="">{prazno}</option>}
          {opcije.map((o) => (
            <option key={o.vrednost} value={o.vrednost}>
              {o.naziv}
            </option>
          ))}
        </select>
        <RiArrowDownSLine className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 transition" aria-hidden />
      </div>
      {greska && (
        <p id={greskaId} className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
    </div>
  );
}
