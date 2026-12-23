"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

// Otvoreni prozori, poslednji otvoren je na kraju. Escape zatvara samo njega.
const otvoreni: { zakljucava: boolean }[] = [];

function zakljucajStranicu() {
  document.body.style.overflow = otvoreni.some((o) => o.zakljucava) ? "hidden" : "";
}

// Zajedničko za Modal, Drawer, korpu, prozor proizvoda i chat: Escape zatvara,
// a stranica ispod se ne skroluje dok je otvoreno (osim kad je „zakljucava“ false).
export function useZatvaranje(otvoren: boolean, onClose: () => void, zakljucava = true) {
  const zatvori = useEffectEvent(onClose);

  useEffect(() => {
    if (!otvoren) return;
    const ovaj = { zakljucava };
    const naTaster = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || otvoreni.at(-1) !== ovaj) return;
      e.preventDefault(); // da isti pritisak ne zatvori i prozor ispod
      zatvori();
    };
    otvoreni.push(ovaj);
    zakljucajStranicu();
    window.addEventListener("keydown", naTaster);
    return () => {
      otvoreni.splice(otvoreni.indexOf(ovaj), 1);
      zakljucajStranicu();
      window.removeEventListener("keydown", naTaster);
    };
  }, [otvoren, zakljucava]);
}

let zatvoriTrenutno: (() => void) | null = null;

// Korpa, meni naloga, pretraga, mobilni meni i chat: kad se jedno otvori, ono što je do tada bilo otvoreno se zatvori.
export function useSamoJedno(otvoren: boolean, onClose: () => void) {
  const zatvori = useEffectEvent(onClose);

  useEffect(() => {
    if (!otvoren) return;
    const ovo = () => zatvori();
    zatvoriTrenutno?.();
    zatvoriTrenutno = ovo;
    return () => {
      if (zatvoriTrenutno === ovo) zatvoriTrenutno = null;
    };
  }, [otvoren]);
}

// Kad se ode na drugu stranicu ili klikne link u headeru, ništa ne ostaje otvoreno preko nje.
export function zatvoriOtvoreno() {
  zatvoriTrenutno?.();
}

const nista = () => () => {};

// true tek u browseru, da bi Modal i Drawer mogli da se prikažu direktno u <body> (portal).
// Bez toga bi ih header sa zamućenom pozadinom „zarobio“ u svojoj visini.
export function useUBrowseru() {
  return useSyncExternalStore(nista, () => true, () => false);
}
