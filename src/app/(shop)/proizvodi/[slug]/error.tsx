"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function GreskaProizvoda({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start gap-5 px-4 py-16 sm:px-6 lg:px-10">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Nešto nije u redu</h1>
      <p className="text-lg text-carbon/70">Proizvod trenutno ne može da se učita. Probaj ponovo za koji trenutak.</p>
      <Button onClick={retry}>Probaj ponovo</Button>
    </main>
  );
}
