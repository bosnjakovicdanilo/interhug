import { useId, type ComponentProps } from "react";
import { poljeKlase } from "./polje";

type InputProps = ComponentProps<"input"> & {
  label?: string;
  greska?: string;
};

export function Input({ label, greska, id, className = "", ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const greskaId = `${inputId}-greska`;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={greska ? true : undefined}
        aria-describedby={greska ? greskaId : undefined}
        className={poljeKlase({ greska: !!greska })}
        {...props}
      />
      {greska && (
        <p id={greskaId} className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
    </div>
  );
}
