"use client";

import { useEffect, useState } from "react";
import { PovezaniProizvodi } from "@/components/shop/PovezaniProizvodi";
import type { Povezani } from "@/lib/povezani";
import { useKorpa } from "./CartProvider";

// Predlozi ispod korpe, prema onome što je u njoj (zadatak 18).
export function PovezaniUKorpi() {
  const { stavke, ucitano } = useKorpa();
  const [povezani, setPovezani] = useState<Povezani | null>(null);
  const slugovi = ucitano ? [...new Set(stavke.map((s) => s.proizvodSlug))].join(",") : "";

  useEffect(() => {
    if (!slugovi) return;
    const kontroler = new AbortController();
    fetch(`/api/korpa/povezani?slug=${encodeURIComponent(slugovi)}`, { signal: kontroler.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((telo) => setPovezani(telo?.data ?? null))
      .catch(() => {
        // Bez predloga korpa radi kao i pre.
      });
    return () => kontroler.abort();
  }, [slugovi]);

  if (!slugovi || !povezani) return null;
  return <PovezaniProizvodi {...povezani} className="mt-8" />;
}
