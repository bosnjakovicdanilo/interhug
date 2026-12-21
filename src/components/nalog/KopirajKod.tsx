"use client";

import { useState } from "react";

export function KopirajKod({ kod }: { kod: string }) {
  const [kopirano, setKopirano] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(kod);
          setKopirano(true);
          setTimeout(() => setKopirano(false), 2000);
        } catch {
          // bez dozvole za clipboard kod ostaje vidljiv za ručno kopiranje
        }
      }}
      className="self-start text-sm font-bold text-wine hover:underline"
      aria-live="polite"
    >
      {kopirano ? "Kopirano ✓" : "Kopiraj kod"}
    </button>
  );
}
