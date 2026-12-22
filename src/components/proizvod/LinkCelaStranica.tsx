"use client";

import type { MouseEvent, ReactNode } from "react";

// Prozor i cela stranica proizvoda imaju istu adresu, pa se do cele stranice dolazi pravim učitavanjem.
export function LinkCelaStranica({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  function otvori(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.history.replaceState(null, "", href);
    window.location.reload();
  }
  return (
    <a href={href} onClick={otvori} className={className}>
      {children}
    </a>
  );
}
