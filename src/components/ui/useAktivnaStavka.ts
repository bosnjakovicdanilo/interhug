import { useEffect, useRef } from "react";

// Na telefonu se meni skroluje vodoravno, pa se pomera tako da se izabrana stavka vidi.
export function useAktivnaStavka<T extends HTMLElement>(putanja: string) {
  const lista = useRef<T>(null);

  useEffect(() => {
    const el = lista.current;
    const stavka = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !stavka) return;
    const okvir = el.getBoundingClientRect();
    const s = stavka.getBoundingClientRect();
    el.scrollLeft += s.left + s.width / 2 - (okvir.left + okvir.width / 2);
  }, [putanja]);

  return lista;
}
