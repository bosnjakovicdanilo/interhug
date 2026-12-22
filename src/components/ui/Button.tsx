import Link from "next/link";
import type { ComponentProps } from "react";

type Varijanta = "primary" | "secondary" | "ghost";
type Velicina = "sm" | "md" | "lg";

const osnova =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold uppercase tracking-wider transition duration-150 disabled:pointer-events-none disabled:opacity-50";

// Dugme ima debljinu kao na starim uređajima i utone kad se pritisne.
const pritisak = "active:translate-y-1 active:shadow-none";

const varijante: Record<Varijanta, string> = {
  primary: `bg-wine text-snow shadow-[inset_0_0_0_3px_var(--color-wine),inset_0_0_0_4px_rgb(250_250_250/0.4),0_4px_0_#4a0a0c] hover:bg-crimson hover:shadow-[inset_0_0_0_3px_var(--color-crimson),inset_0_0_0_4px_rgb(250_250_250/0.6),0_4px_0_#7f1416] ${pritisak}`,
  secondary: `border-[1.5px] border-carbon bg-etiketa text-carbon shadow-[0_4px_0_var(--color-carbon)] hover:border-wine hover:text-wine hover:shadow-[0_4px_0_var(--color-wine)] ${pritisak}`,
  ghost: "text-carbon hover:bg-paper-dark",
};

const velicine: Record<Velicina, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-3.5 text-sm",
  lg: "px-8 py-4 text-base",
};

type ZajednickiProps = {
  varijanta?: Varijanta;
  velicina?: Velicina;
  punaSirina?: boolean;
};

export function buttonKlase({ varijanta = "primary", velicina = "md", punaSirina }: ZajednickiProps = {}) {
  return [osnova, varijante[varijanta], velicine[velicina], punaSirina ? "w-full" : ""].join(" ");
}

type ButtonProps = ComponentProps<"button"> & ZajednickiProps;

export function Button({ varijanta, velicina, punaSirina, className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonKlase({ varijanta, velicina, punaSirina })} ${className}`} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & ZajednickiProps;

// Isti izgled kao Button, ali kao link (npr. „Pogledaj prodavnicu“)
export function ButtonLink({ varijanta, velicina, punaSirina, className = "", ...props }: ButtonLinkProps) {
  return <Link className={`${buttonKlase({ varijanta, velicina, punaSirina })} ${className}`} {...props} />;
}
