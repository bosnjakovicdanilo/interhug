import type { ReactNode } from "react";

export function NaslovNaloga({ children, opis }: { children: ReactNode; opis?: ReactNode }) {
  return (
    <div>
      <h1 className="text-balance text-3xl font-black uppercase leading-none sm:text-[44px]">{children}</h1>
      {opis && <p className="mt-3 max-w-prose text-carbon/70">{opis}</p>}
    </div>
  );
}
