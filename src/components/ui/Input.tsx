import { useId, type ComponentProps } from "react";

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
        className={`rounded-xl border-[1.5px] bg-snow px-4 py-3 text-base font-medium outline-none transition placeholder:text-carbon/40 focus:border-wine ${
          greska ? "border-crimson" : "border-carbon/15"
        }`}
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
