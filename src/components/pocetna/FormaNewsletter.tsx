"use client";

import { useState, type FormEvent } from "react";
import { GODINE, INTERESOVANJA, proveriPrijavu } from "@/lib/newsletter";

const opcija =
  "flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-snow/50 px-4 text-sm font-bold transition hover:border-snow has-checked:border-snow has-checked:bg-snow has-checked:text-wine has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-snow";

// Prijava na newsletter (zadatak 33). Godine određuju ciljnu grupu, interesovanja se čuvaju uz kontakt.
export function FormaNewsletter() {
  const [stanje, setStanje] = useState<"unos" | "salje" | "gotovo">("unos");
  const [greska, setGreska] = useState<string | null>(null);

  async function posalji(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const forma = new FormData(e.currentTarget);
    const telo = {
      email: forma.get("email"),
      godine: forma.get("godine"),
      interesovanja: forma.getAll("interesovanja"),
      sajt: forma.get("sajt"),
    };
    const provera = proveriPrijavu(telo);
    if (!provera.ok) return setGreska(provera.poruka);

    setGreska(null);
    setStanje("salje");
    try {
      const odgovor = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(telo),
      });
      if (odgovor.ok) return setStanje("gotovo");
      const { error } = await odgovor.json().catch(() => ({ error: null }));
      setGreska(error?.message ?? "Prijava nije uspela. Probaj ponovo.");
    } catch {
      setGreska("Nema veze sa serverom. Proveri internet i probaj ponovo.");
    }
    setStanje("unos");
  }

  if (stanje === "gotovo") {
    return (
      <p role="status" className="mt-8 text-xl font-bold">
        Tu si. Javljamo se čim bude nečeg novog.
      </p>
    );
  }

  return (
    <form onSubmit={posalji} noValidate className="mx-auto mt-8 flex max-w-xl flex-col gap-6">
      <fieldset>
        <legend className="mx-auto mb-3 font-bold">Koliko imaš godina?</legend>
        <div className="flex flex-wrap justify-center gap-2">
          {GODINE.map((g) => (
            <label key={g.vrednost} className={opcija}>
              <input type="radio" name="godine" value={g.vrednost} className="sr-only" />
              {g.naziv}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mx-auto mb-3 font-bold">Šta te zanima?</legend>
        <div className="flex flex-wrap justify-center gap-2">
          {INTERESOVANJA.map((i) => (
            <label key={i.vrednost} className={opcija}>
              <input type="checkbox" name="interesovanja" value={i.vrednost} className="sr-only" />
              {i.naziv}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Zamka za botove: ljudi ovo polje ne vide */}
      <input name="sajt" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={255}
          placeholder="Tvoj email"
          aria-label="Email adresa"
          aria-describedby={greska ? "newsletter-greska" : undefined}
          className="h-14 min-w-0 rounded-full bg-snow px-6 text-carbon outline-none placeholder:text-carbon/60 focus-visible:ring-4 focus-visible:ring-snow/40 sm:flex-1"
        />
        <button
          type="submit"
          disabled={stanje === "salje"}
          className="h-14 rounded-full bg-carbon px-8 text-sm font-bold uppercase tracking-wider transition hover:bg-black disabled:opacity-60"
        >
          {stanje === "salje" ? "Šaljem…" : "Prijavi se"}
        </button>
      </div>
      {greska && (
        <p id="newsletter-greska" role="alert" className="font-bold">
          {greska}
        </p>
      )}
      <p className="text-sm text-snow/80">Pišemo samo kad ima šta novo. Odjava je na dnu svakog mejla.</p>
    </form>
  );
}
