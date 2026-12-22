"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui";
import { GODINE, INTERESOVANJA, proveriPrijavu } from "@/lib/newsletter";

const opcija =
  "flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-carbon/20 px-4 text-sm font-bold transition hover:border-carbon has-checked:border-wine has-checked:bg-wine has-checked:text-snow has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-crimson";

const kartica = "w-full max-w-2xl rounded-[22px] bg-list p-6 text-carbon sm:p-9 lg:justify-self-end";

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
      <div role="status" className={`${kartica} py-14 text-center sm:py-20`}>
        <p className="font-rukopis text-4xl leading-none text-wine">Tu si!</p>
        <p className="mt-3 text-lg font-bold">Javljamo se čim bude nečeg novog.</p>
      </div>
    );
  }

  return (
    <form onSubmit={posalji} onChange={() => setGreska(null)} noValidate className={`${kartica} flex flex-col gap-6`}>
      <fieldset>
        <legend className="mb-3 font-bold">Koliko imaš godina?</legend>
        <div className="flex flex-wrap gap-2">
          {GODINE.map((g) => (
            <label key={g.vrednost} className={opcija}>
              <input type="radio" name="godine" value={g.vrednost} className="sr-only" />
              {g.naziv}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-bold">Šta te zanima?</legend>
        <div className="flex flex-wrap gap-2">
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={255}
          placeholder="Tvoj email"
          aria-label="Email adresa"
          aria-describedby={greska ? "newsletter-greska" : undefined}
          className="h-13 min-w-0 shrink-0 rounded-full border-[1.5px] border-carbon/20 bg-white px-6 outline-none placeholder:text-carbon/65 focus:border-wine sm:flex-1"
        />
        <Button type="submit" disabled={stanje === "salje"} className="h-13 px-8">
          {stanje === "salje" ? "Šaljem…" : "Prijavi se"}
        </Button>
      </div>
      {greska && (
        <p id="newsletter-greska" role="alert" className="font-bold text-crimson">
          {greska}
        </p>
      )}
      <p className="text-sm text-carbon/70">Pišemo samo kad ima šta novo. Odjava je na dnu svakog mejla.</p>
    </form>
  );
}
