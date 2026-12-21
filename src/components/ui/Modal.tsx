"use client";

import type { ReactNode } from "react";
import { RiCloseLine } from "@remixicon/react";
import { createPortal } from "react-dom";
import { useUBrowseru, useZatvaranje } from "./useZatvaranje";

type ModalProps = {
  otvoren: boolean;
  onClose: () => void;
  naslov: string;
  children: ReactNode;
};

export function Modal({ otvoren, onClose, naslov, children }: ModalProps) {
  useZatvaranje(otvoren, onClose);
  const uBrowseru = useUBrowseru();
  if (!otvoren || !uBrowseru) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-carbon/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={naslov}
        className="relative max-h-[90vh] w-full overflow-auto rounded-t-3xl bg-paper p-6 shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-black uppercase">{naslov}</h2>
          <button onClick={onClose} aria-label="Zatvori" className="grid size-10 place-items-center rounded-full hover:bg-paper-dark">
            <RiCloseLine className="size-6" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
