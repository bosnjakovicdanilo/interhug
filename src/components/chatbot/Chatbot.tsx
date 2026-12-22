"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RiCloseLine, RiSendPlane2Fill } from "@remixicon/react";
import { useZatvaranje } from "@/components/ui/useZatvaranje";
import { odgovori, odgovorNaTemu, POZDRAV, type OdgovorBota } from "@/lib/chatbot";

// Chatbot widget (zadatak 32): crveni jezičak na desnoj ivici ekrana i prozor razgovora.
// Jezičak se izvuče kad se mišem pređe preko njega, a klik ili dodir otvara razgovor.
// Sva logika je u lib/chatbot.ts (zadatak 31), ovde je samo prikaz.

type Poruka =
  | { id: number; od: "korisnik"; tekst: string }
  | { id: number; od: "bot"; odgovor: OdgovorBota };

let brojac = 0;
const novaId = () => ++brojac;

export function Chatbot() {
  const [otvoren, setOtvoren] = useState(false);
  const [poruke, setPoruke] = useState<Poruka[]>([{ id: novaId(), od: "bot", odgovor: POZDRAV }]);
  const [unos, setUnos] = useState("");
  const [kuca, setKuca] = useState(false);
  const [tema, setTema] = useState<string | null>(null);
  const kraj = useRef<HTMLDivElement>(null);
  const polje = useRef<HTMLInputElement>(null);
  const dugme = useRef<HTMLButtonElement>(null);

  // Nova poruka: skroluj do dna.
  useEffect(() => {
    kraj.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [poruke, kuca]);

  useEffect(() => {
    if (!otvoren) return;
    polje.current?.focus();
  }, [otvoren]);

  function zatvori() {
    setOtvoren(false);
    dugme.current?.focus();
  }
  useZatvaranje(otvoren, zatvori, false);

  // Bot „kuca“ kratko pre odgovora, da razgovor deluje prirodnije.
  function posaljiBotu(tekstKorisnika: string, odgovor: OdgovorBota) {
    setPoruke((p) => [...p, { id: novaId(), od: "korisnik", tekst: tekstKorisnika }]);
    setKuca(true);
    setTimeout(() => {
      setKuca(false);
      setPoruke((p) => [...p, { id: novaId(), od: "bot", odgovor }]);
      if (odgovor.temaId) setTema(odgovor.temaId);
    }, 450);
  }

  function izaberi(id: string, pitanje: string) {
    const o = odgovorNaTemu(id);
    if (o) posaljiBotu(pitanje, o);
  }

  function posalji(e: FormEvent) {
    e.preventDefault();
    const tekst = unos.trim();
    if (!tekst || kuca) return;
    setUnos("");
    posaljiBotu(tekst, odgovori(tekst, tema));
  }

  const poslednja = poruke[poruke.length - 1];

  return (
    <>
      <button
        ref={dugme}
        type="button"
        onClick={() => setOtvoren(true)}
        aria-expanded={otvoren}
        aria-controls="interhug-chat"
        aria-label="Otvori chat, pitaj nas nešto"
        className={`group fixed bottom-[15svh] right-0 z-[43] flex h-16 translate-x-[calc(100%-14px)] items-stretch transition-transform duration-300 ease-out before:absolute before:-inset-y-2 before:-left-5 before:right-0 hover:translate-x-0 focus-visible:translate-x-0 motion-reduce:transition-none ${
          otvoren ? "invisible" : ""
        }`}
      >
        <span className="relative w-3.5 rounded-l-md bg-crimson shadow-[-3px_3px_10px_rgb(23_23_23/0.25)]" />
        <span className="papir relative flex items-center gap-3 border-y-2 border-crimson bg-etiketa pl-3 pr-6">
          <Image src="/brand/znak-boja.svg" alt="" width={40} height={31} className="h-auto w-10" />
          <span className="whitespace-nowrap font-rukopis text-2xl leading-none text-wine">Pitaj nas nešto</span>
        </span>
      </button>

      {otvoren && (
        <section
          id="interhug-chat"
          role="dialog"
          aria-label="Interhug chat"
          className="prozor-ulaz papir fixed inset-x-0 bottom-0 z-[80] flex h-[85dvh] flex-col overflow-hidden rounded-t-[22px] border-2 border-wine bg-paper shadow-2xl shadow-carbon/40 sm:inset-x-auto sm:bottom-6 sm:right-8 sm:h-[min(620px,calc(100dvh-7rem))] sm:w-[390px] sm:rounded-[22px]"
        >
          <header className="flex items-center gap-3 bg-wine px-5 pb-3.5 pt-4 text-snow">
            <span className="grid size-12 shrink-0 -rotate-6 place-items-center rounded-md bg-etiketa shadow-polaroid">
              <Image src="/brand/znak-boja.svg" alt="" width={34} height={27} className="h-auto w-[34px]" />
            </span>
            <div className="flex-1">
              <h2 className="font-rukopis text-[26px] leading-none">Interhug pomoćnik</h2>
              <p className="mt-1 text-xs text-snow/75">Odgovara odmah, 0–24</p>
            </div>
            <button
              type="button"
              onClick={zatvori}
              aria-label="Zatvori chat"
              className="grid size-10 place-items-center rounded-full hover:bg-snow/15"
            >
              <RiCloseLine className="size-6" />
            </button>
          </header>
          <div aria-hidden className="pruge shrink-0" />

          <div className="skrol flex-1 px-4 py-5" aria-live="polite">
            <ul className="flex flex-col gap-3">
              {poruke.map((p) =>
                p.od === "korisnik" ? (
                  <li key={p.id} className="max-w-[85%] self-end rounded-2xl rounded-br-none bg-wine px-4 py-2.5 text-snow shadow-[2px_3px_0_rgb(127_20_22/0.2)]">
                    {p.tekst}
                  </li>
                ) : (
                  <li key={p.id} className="flex max-w-[90%] flex-col gap-2 self-start">
                    <div className="flex flex-col gap-2 rounded-2xl rounded-bl-none bg-list px-4 py-3 text-[15px] leading-relaxed shadow-[2px_3px_0_rgb(23_23_23/0.08)]">
                      {p.odgovor.tekst.map((pasus, i) => (
                        <p key={i}>{pasus}</p>
                      ))}
                    </div>
                    {p.odgovor.linkovi.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {p.odgovor.linkovi.map((l) =>
                          l.href.startsWith("http") ? (
                            <a
                              key={l.href}
                              href={l.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full border-[1.5px] border-wine px-3 py-1.5 text-sm font-bold text-wine hover:bg-wine hover:text-snow"
                            >
                              {l.naziv} ↗
                            </a>
                          ) : l.href.startsWith("#") ? (
                            <a
                              key={l.href}
                              href={l.href}
                              onClick={() => setOtvoren(false)}
                              className="rounded-full border-[1.5px] border-wine px-3 py-1.5 text-sm font-bold text-wine hover:bg-wine hover:text-snow"
                            >
                              {l.naziv} →
                            </a>
                          ) : (
                            <Link
                              key={l.href}
                              href={l.href}
                              onClick={() => setOtvoren(false)}
                              className="rounded-full border-[1.5px] border-wine px-3 py-1.5 text-sm font-bold text-wine hover:bg-wine hover:text-snow"
                            >
                              {l.naziv} →
                            </Link>
                          ),
                        )}
                      </div>
                    )}
                  </li>
                ),
              )}
              {kuca && (
                <li className="self-start rounded-2xl rounded-bl-none bg-list px-4 py-3" aria-label="Pomoćnik kuca">
                  <span className="flex gap-1">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="size-2 animate-bounce rounded-full bg-carbon/40" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                </li>
              )}
            </ul>

            {/* Ponuđena pitanja uvek prate poslednji odgovor bota */}
            {!kuca && poslednja.od === "bot" && poslednja.odgovor.ponude.length > 0 && (
              <div className="mt-4 flex flex-col items-start gap-2">
                {poslednja.odgovor.ponude.map((pon) => (
                  <button
                    key={pon.id}
                    type="button"
                    onClick={() => izaberi(pon.id, pon.pitanje)}
                    className="rounded-lg border-[1.5px] border-dashed border-wine/45 bg-list/70 px-3.5 py-2 text-left text-sm font-bold transition hover:border-solid hover:border-wine hover:text-wine"
                  >
                    {pon.pitanje}
                  </button>
                ))}
              </div>
            )}
            <div ref={kraj} />
          </div>

          <form onSubmit={posalji} className="flex items-center gap-2 border-t-2 border-dashed border-wine/25 p-3">
            <input
              ref={polje}
              value={unos}
              onChange={(e) => setUnos(e.target.value)}
              placeholder="Napiši pitanje…"
              aria-label="Tvoje pitanje"
              maxLength={300}
              className="min-w-0 flex-1 rounded-full border-[1.5px] border-carbon/20 bg-list px-4 py-2.5 text-base outline-none focus:border-wine"
            />
            <button
              type="submit"
              disabled={!unos.trim() || kuca}
              aria-label="Pošalji"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-wine text-snow transition hover:bg-crimson disabled:opacity-40"
            >
              <RiSendPlane2Fill className="size-5" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
