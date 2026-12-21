"use client";

import { useState } from "react";
import { RiCheckLine, RiFacebookFill, RiLinksLine, RiTwitterXLine, RiWhatsappLine } from "@remixicon/react";

const dugme =
  "grid size-11 place-items-center rounded-full border-[1.5px] border-carbon/20 transition hover:border-carbon hover:bg-carbon hover:text-snow";

// Deljenje proizvoda na mrežama (zadatak 38). Obični linkovi: bez skripti Facebooka i drugih mreža.
export function Deljenje({ adresa, naziv }: { adresa: string; naziv: string }) {
  const [poruka, setPoruka] = useState("");
  const url = encodeURIComponent(adresa);
  const tekst = encodeURIComponent(`${naziv} | Interhug`);

  const mreze = [
    { naziv: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}`, Ikonica: RiFacebookFill },
    { naziv: "X", href: `https://x.com/intent/post?url=${url}&text=${tekst}`, Ikonica: RiTwitterXLine },
    { naziv: "WhatsApp", href: `https://wa.me/?text=${tekst}%20${url}`, Ikonica: RiWhatsappLine },
  ];

  async function kopiraj() {
    try {
      await navigator.clipboard.writeText(adresa);
      setPoruka("Link je kopiran.");
    } catch {
      setPoruka("Kopiranje nije uspelo. Kopiraj link iz adrese.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="mr-2 font-bold">Podeli</h2>
      {mreze.map(({ naziv: mreza, href, Ikonica }) => (
        <a key={mreza} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Podeli na mreži ${mreza}`} className={dugme}>
          <Ikonica className="size-5" />
        </a>
      ))}
      <button type="button" onClick={kopiraj} aria-label="Kopiraj link" className={dugme}>
        {poruka === "Link je kopiran." ? <RiCheckLine className="size-5" /> : <RiLinksLine className="size-5" />}
      </button>
      <p role="status" className="text-sm text-carbon/70">
        {poruka}
      </p>
    </div>
  );
}
