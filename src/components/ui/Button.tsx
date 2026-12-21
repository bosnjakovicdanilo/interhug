import Link from "next/link";
import type { ComponentProps } from "react";

type Varijanta = "primary" | "secondary" | "ghost";
type Velicina = "sm" | "md" | "lg";

const osnova =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold uppercase tracking-wider transition duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50";

const varijante: Record<Varijanta, string> = {
  primary: "bg-wine text-snow hover:bg-crimson",
  secondary: "border-[1.5px] border-carbon text-carbon hover:bg-carbon hover:text-snow",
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
