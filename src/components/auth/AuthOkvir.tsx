import type { ReactNode } from "react";

// Zajednički izgled za stranice prijave i registracije.
export function AuthOkvir({ naslov, podnaslov, children }: { naslov: string; podnaslov: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:py-20">
      <div className="rounded-3xl bg-snow p-6 shadow-[0_1px_0_rgba(23,23,23,0.06)] sm:p-10">
        <h1 className="text-4xl font-black uppercase leading-none sm:text-5xl">{naslov}</h1>
        <p className="mb-8 mt-3 text-carbon/70">{podnaslov}</p>
        {children}
      </div>
    </main>
  );
}

export function FormaUcitavanje() {
  return <div aria-hidden className="h-72 animate-pulse rounded-2xl bg-paper" />;
}
