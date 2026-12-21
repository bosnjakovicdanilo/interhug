"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function GreskaProdavnice({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-start gap-5 py-10">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Nešto nije u redu</h1>
      <p className="text-lg text-carbon/70">Proizvodi trenutno ne mogu da se učitaju. Probaj ponovo za koji trenutak.</p>
      <Button onClick={retry}>Probaj ponovo</Button>
    </div>
  );
}
