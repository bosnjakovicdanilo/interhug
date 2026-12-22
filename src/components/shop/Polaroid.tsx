import Link from "next/link";
import type { ReactNode } from "react";

type PolaroidProps = {
  href: string;
  natpis: string;
  children: ReactNode; // slika
  className?: string; // nagib i veličina natpisa
};

// Slika u belom okviru sa rukopisnim natpisom. Na prelazak mišem se ispravi.
export function Polaroid({ href, natpis, children, className = "" }: PolaroidProps) {
  return (
    <Link
      href={href}
      scroll={false} // proizvod se otvara preko ove stranice
      className={`block bg-white px-[5.5%] pt-[5.5%] shadow-polaroid transition duration-300 hover:rotate-0 motion-reduce:transition-none ${className}`}
    >
      {children}
      <span className="grid min-h-[2.6em] place-items-center text-center font-rukopis leading-none">{natpis}</span>
    </Link>
  );
}
