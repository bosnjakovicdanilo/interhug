import type { ReactNode } from "react";

// Zajednički izgled za stranice prijave i registracije.
export function AuthOkvir({ naslov, podnaslov, children }: { naslov: string; podnaslov: string; children: ReactNode }) {
  return (
    <main className="relative flex w-full flex-1 flex-col justify-center overflow-hidden px-4 py-12">
      <div aria-hidden className="zraci [--izvor:50%]" />
      <div className="selotejp list-papira mx-auto w-full max-w-md p-6 sm:p-10">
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
