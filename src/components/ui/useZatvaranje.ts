"use client";

import { useEffect, useSyncExternalStore } from "react";

// Zajedničko za Modal i Drawer: Escape zatvara, stranica ispod se ne skroluje dok je otvoreno
export function useZatvaranje(otvoren: boolean, onClose: () => void) {
  useEffect(() => {
    if (!otvoren) return;
    const naTaster = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prethodno = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", naTaster);
    return () => {
      document.body.style.overflow = prethodno;
      window.removeEventListener("keydown", naTaster);
    };
  }, [otvoren, onClose]);
}

const nista = () => () => {};

// true tek u browseru, da bi Modal i Drawer mogli da se prikažu direktno u <body> (portal).
// Bez toga bi ih header sa zamućenom pozadinom „zarobio“ u svojoj visini.
export function useUBrowseru() {
  return useSyncExternalStore(nista, () => true, () => false);
}
