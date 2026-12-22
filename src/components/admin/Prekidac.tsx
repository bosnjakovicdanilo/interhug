"use client";

import { Modal } from "@/components/ui";

type PrekidacProps = {
  ukljuceno: boolean;
  naziv: string;
  opis?: string; // za čitače ekrana
  radi: boolean;
  onPromena: () => void;
  greska: string | null;
  onZatvoriGresku: () => void;
};

// Dugme u listama admina koje nešto uključuje ili isključuje: kupon, recenziju, nalog.
export function Prekidac({ ukljuceno, naziv, opis, radi, onPromena, greska, onZatvoriGresku }: PrekidacProps) {
  return (
    <>
      <button
        type="button"
        onClick={onPromena}
        disabled={radi}
        aria-label={opis}
        className={`shrink-0 rounded-full border-[1.5px] px-3 py-1.5 text-sm font-bold transition disabled:opacity-50 ${
          ukljuceno ? "border-carbon/20 hover:border-crimson hover:text-crimson" : "border-carbon bg-carbon text-snow hover:border-wine hover:bg-wine"
        }`}
      >
        {radi ? "…" : naziv}
      </button>
      <Modal otvoren={greska !== null} onClose={onZatvoriGresku} naslov="Nije sačuvano">
        <p role="alert">{greska}</p>
      </Modal>
    </>
  );
}
