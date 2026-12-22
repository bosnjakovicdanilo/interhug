"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RiCloseLine, RiSendPlane2Fill } from "@remixicon/react";
import { odgovori, odgovorNaTemu, POZDRAV, type OdgovorBota } from "@/lib/chatbot";

// Chatbot widget (zadatak 32): plutajuće dugme dole desno i prozor razgovora.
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

  // Escape zatvara prozor i vraća fokus na dugme.
  useEffect(() => {
    if (!otvoren) return;
    polje.current?.focus();
    const naTaster = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOtvoren(false);
        dugme.current?.focus();
      }
    };
    window.addEventListener("keydown", naTaster);
    return () => window.removeEventListener("keydown", naTaster);
  }, [otvoren]);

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
        onClick={() => setOtvoren((o) => !o)}
        aria-expanded={otvoren}
        aria-controls="interhug-chat"
        aria-label={otvoren ? "Zatvori chat" : "Otvori chat, pitaj nas nešto"}
        className={`fixed bottom-[84px] right-4 z-[80] grid size-14 place-items-center rounded-full bg-wine shadow-lg shadow-wine/30 transition hover:scale-105 hover:bg-crimson sm:bottom-[104px] sm:right-5 ${
          otvoren ? "max-sm:hidden" : ""
        }`}
      >
        {otvoren ? (
          <RiCloseLine className="size-7 text-snow" />
        ) : (
          <Image src="/brand/znak-beli.svg" alt="" width={34} height={27} className="h-auto w-[34px]" />
        )}
      </button>

      {otvoren && (
        <section
          id="interhug-chat"
          role="dialog"
          aria-label="Interhug chat"
          className="fixed inset-x-0 bottom-0 z-[80] flex h-[85dvh] flex-col overflow-hidden rounded-t-3xl border border-carbon/10 bg-paper shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-24 sm:h-[min(600px,calc(100dvh-7rem))] sm:w-[380px] sm:rounded-3xl"
        >
          <header className="flex items-center gap-3 bg-wine px-5 py-4 text-snow">
            <span className="grid size-10 place-items-center rounded-full bg-snow/15">
              <Image src="/brand/znak-beli.svg" alt="" width={26} height={20} className="h-auto w-[26px]" />
            </span>
            <div className="flex-1">
              <h2 className="font-black uppercase leading-tight">Interhug pomoćnik</h2>
              <p className="text-xs text-snow/70">Odgovara odmah, 0–24</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOtvoren(false);
                dugme.current?.focus();
              }}
              aria-label="Zatvori chat"
              className="grid size-10 place-items-center rounded-full hover:bg-snow/15"
            >
              <RiCloseLine className="size-6" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5" aria-live="polite">
            <ul className="flex flex-col gap-3">
              {poruke.map((p) =>
                p.od === "korisnik" ? (
                  <li key={p.id} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-wine px-4 py-2.5 text-snow">
                    {p.tekst}
                  </li>
                ) : (
                  <li key={p.id} className="flex max-w-[90%] flex-col gap-2 self-start">
                    <div className="flex flex-col gap-2 rounded-2xl rounded-bl-md bg-snow px-4 py-3 text-[15px] leading-relaxed">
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
                <li className="self-start rounded-2xl rounded-bl-md bg-snow px-4 py-3" aria-label="Pomoćnik kuca">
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
                    className="rounded-2xl border-[1.5px] border-carbon/15 bg-snow px-3.5 py-2 text-left text-sm font-bold transition hover:border-wine hover:text-wine"
                  >
                    {pon.pitanje}
                  </button>
                ))}
              </div>
            )}
            <div ref={kraj} />
          </div>

          <form onSubmit={posalji} className="flex items-center gap-2 border-t border-carbon/10 bg-snow p-3">
            <input
              ref={polje}
              value={unos}
              onChange={(e) => setUnos(e.target.value)}
              placeholder="Napiši pitanje…"
              aria-label="Tvoje pitanje"
              maxLength={300}
              className="min-w-0 flex-1 rounded-full bg-paper px-4 py-3 text-base outline-none focus:ring-2 focus:ring-wine/40"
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
