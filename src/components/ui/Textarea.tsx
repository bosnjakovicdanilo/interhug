import { useId, type ComponentProps, type ReactNode } from "react";
import { poljeKlase } from "./polje";

type TextareaProps = ComponentProps<"textarea"> & {
  label: ReactNode;
  opis?: string;
};

export function Textarea({ label, opis, id, className = "", ...props }: TextareaProps) {
  const autoId = useId();
  const poljeId = id ?? autoId;
  const opisId = `${poljeId}-opis`;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={poljeId} className="text-sm font-bold">
        {label}
      </label>
      <textarea
        id={poljeId}
        aria-describedby={opis ? opisId : undefined}
        className={`${poljeKlase()} min-h-24 resize-y`}
        {...props}
      />
      {opis && (
        <p id={opisId} className="text-sm text-carbon/60">
          {opis}
        </p>
      )}
    </div>
  );
}
