"use client";

import { useEffect, useRef, useState } from "react";

const INSTAGRAM = "https://www.instagram.com";

// Instagram iz okvira javlja koliko je objava visoka, pa se okvir prilagodi i ništa nije odsečeno.
export function OkvirObjave({ adresa }: { adresa: string }) {
  const okvir = useRef<HTMLIFrameElement>(null);
  const [visina, setVisina] = useState(640);

  useEffect(() => {
    const naPoruku = (e: MessageEvent) => {
      if (e.origin !== INSTAGRAM || e.source !== okvir.current?.contentWindow || typeof e.data !== "string") return;
      try {
        const { type, details } = JSON.parse(e.data);
        if (type === "MEASURE" && details?.height > 0) setVisina(details.height);
      } catch {
        // Poruka nije u očekivanom obliku, pa visina ostaje ista.
      }
    };
    window.addEventListener("message", naPoruku);
    return () => window.removeEventListener("message", naPoruku);
  }, []);

  return (
    <iframe
      ref={okvir}
      src={adresa}
      title="Instagram objava brenda Interhug"
      loading="lazy"
      style={{ height: visina }}
      className="mx-auto w-full max-w-[420px] rounded-3xl border-0 bg-snow"
    />
  );
}
