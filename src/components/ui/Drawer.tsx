"use client";

import type { ReactNode } from "react";
import { RiCloseLine } from "@remixicon/react";
import { createPortal } from "react-dom";
import { useUBrowseru, useZatvaranje } from "./useZatvaranje";

type DrawerProps = {
  otvoren: boolean;
  onClose: () => void;
  naslov: string;
  strana?: "levo" | "desno";
  children: ReactNode;
  footer?: ReactNode;
};

// Panel koji izlazi sa strane: mobilni meni, korpa (Tamarin zadatak 19), filteri na telefonu
export function Drawer({ otvoren, onClose, naslov, strana = "desno", children, footer }: DrawerProps) {
  useZatvaranje(otvoren, onClose);
  const uBrowseru = useUBrowseru();
  const desno = strana === "desno";
  if (!uBrowseru) return null;

  return createPortal(
    <div className={`fixed inset-0 z-[90] ${otvoren ? "" : "pointer-events-none"}`} aria-hidden={!otvoren} inert={!otvoren}>
      <div
        className={`absolute inset-0 bg-carbon/50 transition-opacity duration-300 ${otvoren ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={naslov}
        className={`absolute top-0 bottom-0 flex w-[min(440px,100%)] flex-col bg-paper transition-transform duration-400 ease-glatko motion-reduce:transition-none ${
          desno ? "right-0" : "left-0"
        } ${otvoren ? "translate-x-0" : desno ? "translate-x-full" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-carbon/15 px-6 py-5">
          <h2 className="text-xl font-black uppercase">{naslov}</h2>
          <button onClick={onClose} aria-label="Zatvori" className="grid size-10 place-items-center rounded-full hover:bg-paper-dark">
            <RiCloseLine className="size-6" />
          </button>
        </div>
        <div className="flex-1 overflow-auto px-6 py-4">{children}</div>
        {footer && <div className="border-t border-carbon/15 px-6 py-5">{footer}</div>}
      </aside>
    </div>,
    document.body,
  );
}
