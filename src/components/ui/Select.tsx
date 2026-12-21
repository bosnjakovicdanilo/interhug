import { useId, type ComponentProps } from "react";
import { RiArrowDownSLine } from "@remixicon/react";

type Opcija = { vrednost: string; naziv: string };

type SelectProps = ComponentProps<"select"> & {
  label?: string;
  greska?: string;
  opcije: Opcija[];
  prazno?: string;
};

export function Select({ label, greska, opcije, prazno, id, className = "", ...props }: SelectProps) {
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
          className={`w-full appearance-none rounded-xl border-[1.5px] bg-snow py-3 pl-4 pr-10 text-base font-medium outline-none transition focus:border-wine ${
            greska ? "border-crimson" : "border-carbon/15"
          }`}
          {...props}
        >
          {prazno && <option value="">{prazno}</option>}
          {opcije.map((o) => (
            <option key={o.vrednost} value={o.vrednost}>
              {o.naziv}
            </option>
          ))}
        </select>
        <RiArrowDownSLine className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2" aria-hidden />
      </div>
      {greska && (
        <p id={greskaId} className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
    </div>
  );
}
