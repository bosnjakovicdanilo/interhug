"use client";

import { useState, type ReactNode } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

type PotvrdaProps = {
  otvoren: boolean;
  onClose: () => void;
  naslov: string;
  dugme: string; // npr. „Da, obriši“
  onPotvrda: () => Promise<void> | void;
  children: ReactNode;
};

// Pitanje pre radnje koja ne može lako da se vrati. Zatvara se tek kad radnja prođe.
export function Potvrda({ otvoren, onClose, naslov, dugme, onPotvrda, children }: PotvrdaProps) {
  const [radi, setRadi] = useState(false);

  async function potvrdi() {
    setRadi(true);
    try {
      await onPotvrda();
    } finally {
      setRadi(false);
      onClose();
    }
  }

  return (
    <Modal otvoren={otvoren} onClose={() => !radi && onClose()} naslov={naslov}>
      {children}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={potvrdi} disabled={radi} aria-busy={radi}>
          {dugme}
        </Button>
        <Button varijanta="ghost" onClick={onClose} disabled={radi}>
          Odustani
        </Button>
      </div>
    </Modal>
  );
}
