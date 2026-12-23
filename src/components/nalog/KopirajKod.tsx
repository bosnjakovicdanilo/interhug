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
      className="self-start rounded-full border border-snow/50 px-3 py-1.5 text-sm font-bold transition duration-200 ease-glatko active:scale-95 hover:bg-snow hover:text-wine"
      aria-live="polite"
    >
      {kopirano ? "Kopirano ✓" : "Kopiraj kod"}
    </button>
  );
}
