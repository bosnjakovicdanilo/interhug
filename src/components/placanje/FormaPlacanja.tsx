"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useKorpa } from "@/components/korpa/CartProvider";
import { PoljeKupona } from "@/components/korpa/PoljeKupona";
import { useKupon } from "@/components/korpa/useKupon";
import { Button, ButtonLink, Input } from "@/components/ui";
import { formatCena } from "@/lib/format";
import { CENA_DOSTAVE, NAZIV_METODA, OPIS_METODA } from "@/lib/placanje";

type Metod = "POUZECEM" | "KARTICA" | "UPLATNICA";
const METODE: Metod[] = ["POUZECEM", "KARTICA", "UPLATNICA"];

type Polja = {
  email: string;
  ime: string;
  prezime: string;
  telefon: string;
  adresa: string;
  grad: string;
  postanskiBroj: string;
  napomena: string;
};
type Greske = Partial<Record<keyof Polja | "metod", string>>;

const PRAZNA_POLJA: Polja = {
  email: "",
  ime: "",
  prezime: "",
  telefon: "",
  adresa: "",
  grad: "",
  postanskiBroj: "",
  napomena: "",
};

// Ista pravila kao na serveru (src/lib/validacija.ts), da kupac odmah vidi grešku ispod polja.
function proveri(p: Polja, metod: Metod | null): Greske {
  const g: Greske = {};
  if (!p.email.trim()) g.email = "Email je obavezan.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) g.email = "Email nije ispravan.";
  if (!p.ime.trim()) g.ime = "Ime je obavezno.";
  if (!p.prezime.trim()) g.prezime = "Prezime je obavezno.";
  if (!p.telefon.trim()) g.telefon = "Telefon je obavezan.";
  else if (!/^\+?[0-9 /-]{6,20}$/.test(p.telefon.trim())) g.telefon = "Upišite ispravan broj, npr. 064 123 4567.";
  if (!p.adresa.trim()) g.adresa = "Adresa je obavezna.";
  if (!p.grad.trim()) g.grad = "Grad je obavezan.";
  if (!/^[0-9]{5}$/.test(p.postanskiBroj.trim())) g.postanskiBroj = "Poštanski broj ima 5 cifara.";
  if (p.napomena.length > 500) g.napomena = "Napomena može imati najviše 500 znakova.";
  if (!metod) g.metod = "Izaberite način plaćanja.";
  return g;
}

type OdgovorGreske = { error?: { code?: string; message?: string; stavke?: { varijantaId: string }[] } };

export function FormaPlacanja({ karticaDostupna }: { karticaDostupna: boolean }) {
  const router = useRouter();
  const { status, korisnik } = useAuth();
  const { stavke, ucitano, osvezi, proverava, isprazni } = useKorpa();
  const kupon = useKupon();
  // Samo ono što je kupac sam upisao; prazna polja prijavljenom kupcu popunjavamo iz naloga.
  const [unos, setUnos] = useState<Partial<Polja>>({});
  const [metod, setMetod] = useState<Metod | null>(null);
  const [greske, setGreske] = useState<Greske>({});
  const [poruka, setPoruka] = useState<string | null>(null);
  const [newsletter, setNewsletter] = useState(false);
  const [salje, setSalje] = useState(false);
  const porukaRef = useRef<HTMLDivElement>(null);

  // Provera cena i zaliha pri otvaranju stranice.
  useEffect(() => {
    if (ucitano) osvezi();
  }, [ucitano, osvezi]);

  const izNaloga: Partial<Polja> = korisnik
    ? { email: korisnik.email, ime: korisnik.ime, prezime: korisnik.prezime }
    : {};
  const polja = Object.fromEntries(
    (Object.keys(PRAZNA_POLJA) as (keyof Polja)[]).map((k) => [k, unos[k] ?? izNaloga[k] ?? ""]),
  ) as Polja;

  const zaPorudzbinu = stavke.filter((s) => s.dostupno !== false && s.kolicina > 0);
  const nedostupne = stavke.filter((s) => s.dostupno === false);
  const medjuzbir = zaPorudzbinu.reduce((z, s) => z + s.cena * s.kolicina, 0);
  // Popust je samo prikaz: server ga ponovo računa pri slanju porudžbine.
  const popust = kupon.vazi?.popust ?? 0;
  const dostava = kupon.vazi?.dostava ?? CENA_DOSTAVE;
  const ukupno = Math.max(0, medjuzbir - popust) + dostava;

  function promeni(kljuc: keyof Polja, vrednost: string) {
    setUnos((u) => ({ ...u, [kljuc]: vrednost }));
    if (greske[kljuc]) setGreske((g) => ({ ...g, [kljuc]: undefined }));
  }

  function prikaziPoruku(tekst: string) {
    setPoruka(tekst);
    requestAnimationFrame(() => porukaRef.current?.focus());
  }

  async function posalji(e: FormEvent) {
    e.preventDefault();
    setPoruka(null);
    const g = proveri(polja, metod);
    setGreske(g);
    if (Object.keys(g).length) {
      const prvo = Object.keys(g)[0];
      document.getElementById(prvo === "metod" ? "metod-POUZECEM" : `polje-${prvo}`)?.focus();
      return;
    }
    if (!zaPorudzbinu.length) return prikaziPoruku("U korpi nema dostupnih proizvoda.");

    setSalje(true);
    try {
      const odgovor = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kupac: {
            email: polja.email.trim(),
            ime: polja.ime.trim(),
            prezime: polja.prezime.trim(),
            telefon: polja.telefon.trim(),
            adresa: polja.adresa.trim(),
            grad: polja.grad.trim(),
            postanskiBroj: polja.postanskiBroj.trim(),
            napomena: polja.napomena.trim() || undefined,
          },
          metodPlacanja: metod,
          stavke: zaPorudzbinu.map((s) => ({ varijantaId: s.varijantaId, kolicina: s.kolicina })),
          kuponKod: kupon.vazi?.kod,
          newsletter: newsletter || undefined,
        }),
      });
      const telo = (await odgovor.json().catch(() => ({}))) as OdgovorGreske & {
        data?: { id: string; tokenGosta?: string };
      };

      if (odgovor.status === 409 && telo.error?.code === "NEMA_NA_STANJU") {
        await osvezi();
        const nazivi = (telo.error.stavke ?? [])
          .map((p) => stavke.find((s) => s.varijantaId === p.varijantaId)?.naziv)
          .filter(Boolean);
        setSalje(false);
        return prikaziPoruku(
          `Neki proizvodi u međuvremenu nisu dostupni u traženoj količini${nazivi.length ? `: ${nazivi.join(", ")}` : ""}. ` +
            "Korpa je osvežena, proverite je i pokušajte ponovo.",
        );
      }
      if (!odgovor.ok || !telo.data) {
        setSalje(false);
        return prikaziPoruku(telo.error?.message ?? "Porudžbina nije poslata. Pokušajte ponovo.");
      }

      const { id, tokenGosta } = telo.data;
      const potvrda = `/porudzbina/${id}${tokenGosta ? `?token=${encodeURIComponent(tokenGosta)}` : ""}`;
      // Porudžbina je napravljena i zalihe su rezervisane, pa korpa više nije potrebna,
      // i kad se plaća karticom: ako plaćanje ne uspe, ponovni pokušaj je na stranici potvrde.
      isprazni();
      kupon.ukloni();

      if (metod === "KARTICA") {
        const r = await fetch(`/api/orders/${id}/kartica`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token: tokenGosta }),
        });
        const k = (await r.json().catch(() => ({}))) as { data?: { url: string } };
        if (r.ok && k.data?.url) {
          window.location.assign(k.data.url);
          return;
        }
        // Porudžbina postoji, samo plaćanje nije pokrenuto: kupac pokušava ponovo sa potvrde.
      }
      router.push(potvrda);
    } catch {
      setSalje(false);
      prikaziPoruku("Nema veze sa serverom. Proverite internet i pokušajte ponovo.");
    }
  }

  if (!ucitano) return <div aria-hidden className="h-96 animate-pulse rounded-3xl bg-snow" />;

  if (!stavke.length && !salje) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-snow p-6 sm:p-10">
        <p className="text-xl font-bold">Korpa je prazna.</p>
        <p className="text-carbon/70">Dodaj nešto u korpu pa se vrati na plaćanje.</p>
        <ButtonLink href="/prodavnica">Idi u prodavnicu</ButtonLink>
      </div>
    );
  }

  return (
    <form onSubmit={posalji} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="flex flex-col gap-6">
        {poruka && (
          <div
            ref={porukaRef}
            tabIndex={-1}
            role="alert"
            className="rounded-2xl border-[1.5px] border-crimson bg-snow p-4 font-medium text-crimson outline-none"
          >
            {poruka}
          </div>
        )}

        <fieldset className="flex flex-col gap-4 rounded-3xl bg-snow p-6 sm:p-8">
          <legend className="sr-only">Podaci za dostavu</legend>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-black uppercase">Podaci za dostavu</h2>
            {status === "gost" && (
              <p className="text-sm text-carbon/70">
                Imaš nalog?{" "}
                <Link href="/prijava?sledeca=/placanje" className="font-bold text-wine underline-offset-4 hover:underline">
                  Prijavi se
                </Link>
                , ili nastavi kao gost.
              </p>
            )}
          </div>
          <Input
            id="polje-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={polja.email}
            onChange={(e) => promeni("email", e.target.value)}
            greska={greske.email}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="polje-ime" label="Ime" autoComplete="given-name" value={polja.ime} onChange={(e) => promeni("ime", e.target.value)} greska={greske.ime} />
            <Input id="polje-prezime" label="Prezime" autoComplete="family-name" value={polja.prezime} onChange={(e) => promeni("prezime", e.target.value)} greska={greske.prezime} />
          </div>
          <Input
            id="polje-telefon"
            label="Telefon"
            type="tel"
            autoComplete="tel"
            placeholder="064 123 4567"
            value={polja.telefon}
            onChange={(e) => promeni("telefon", e.target.value)}
            greska={greske.telefon}
          />
          <Input
            id="polje-adresa"
            label="Ulica i broj"
            autoComplete="street-address"
            value={polja.adresa}
            onChange={(e) => promeni("adresa", e.target.value)}
            greska={greske.adresa}
          />
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <Input id="polje-grad" label="Grad" autoComplete="address-level2" value={polja.grad} onChange={(e) => promeni("grad", e.target.value)} greska={greske.grad} />
            <Input
              id="polje-postanskiBroj"
              label="Poštanski broj"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              value={polja.postanskiBroj}
              onChange={(e) => promeni("postanskiBroj", e.target.value)}
              greska={greske.postanskiBroj}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="polje-napomena" className="text-sm font-bold">
              Napomena za kurira <span className="font-medium text-carbon/70">(nije obavezno)</span>
            </label>
            <textarea
              id="polje-napomena"
              rows={3}
              maxLength={500}
              value={polja.napomena}
              onChange={(e) => promeni("napomena", e.target.value)}
              className="rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-3 text-base font-medium outline-none transition focus:border-wine"
            />
          </div>
        </fieldset>

        <fieldset
          className="flex flex-col gap-3 rounded-3xl bg-snow p-6 sm:p-8"
          aria-describedby={greske.metod ? "metod-greska" : undefined}
        >
          <legend className="sr-only">Način plaćanja</legend>
          <h2 className="text-xl font-black uppercase">Način plaćanja</h2>
          {METODE.map((m) => {
            const onemoguceno = m === "KARTICA" && !karticaDostupna;
            return (
              <label
                key={m}
                className={`flex gap-3 rounded-2xl border-[1.5px] p-4 transition ${
                  metod === m ? "border-wine bg-paper/50" : "border-carbon/15"
                } ${onemoguceno ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-wine"}`}
              >
                <input
                  id={`metod-${m}`}
                  type="radio"
                  name="metod"
                  value={m}
                  checked={metod === m}
                  disabled={onemoguceno}
                  onChange={() => {
                    setMetod(m);
                    setGreske((g) => ({ ...g, metod: undefined }));
                  }}
                  className="mt-1 size-4 accent-wine"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-bold">{NAZIV_METODA[m]}</span>
                  <span className="text-sm text-carbon/70">
                    {onemoguceno ? "Plaćanje karticom nije podešeno." : OPIS_METODA[m]}
                  </span>
                </span>
              </label>
            );
          })}
          {greske.metod && (
            <p id="metod-greska" className="text-sm font-medium text-crimson">
              {greske.metod}
            </p>
          )}
        </fieldset>
      </div>

      <aside aria-label="Pregled porudžbine" className="flex flex-col gap-4 rounded-3xl bg-snow p-6 sm:p-8 lg:sticky lg:top-24">
        <h2 className="text-xl font-black uppercase">Tvoja porudžbina</h2>
        <ul className="flex flex-col gap-3">
          {zaPorudzbinu.map((s) => (
            <li key={s.varijantaId} className="flex gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper">
                {s.slika && <Image src={s.slika} alt="" fill sizes="64px" className="object-contain p-1" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-bold">{s.naziv}</span>
                <span className="text-sm text-carbon/70">
                  {s.velicina} · {s.boja} · {s.kolicina} kom.
                </span>
              </div>
              <span className="font-bold">{formatCena(s.cena * s.kolicina)}</span>
            </li>
          ))}
        </ul>
        {nedostupne.length > 0 && (
          <p className="text-sm font-medium text-crimson">
            Nisu dostupni i neće biti poručeni: {nedostupne.map((s) => s.naziv).join(", ")}.
          </p>
        )}
        <Link href="/korpa" className="text-sm font-bold text-wine underline-offset-4 hover:underline">
          Izmeni korpu
        </Link>
        <PoljeKupona kupon={kupon} />
        <dl className="flex flex-col gap-2 border-t border-carbon/10 pt-4">
          <div className="flex justify-between">
            <dt className="text-carbon/70">Međuzbir</dt>
            <dd className="font-bold">{formatCena(medjuzbir)}</dd>
          </div>
          {popust > 0 && (
            <div className="flex justify-between text-wine">
              <dt>Popust ({kupon.vazi?.kod})</dt>
              <dd className="font-bold">−{formatCena(popust)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-carbon/70">Dostava</dt>
            <dd className="font-bold">{dostava === 0 ? "Besplatna" : formatCena(dostava)}</dd>
          </div>
        </dl>
        <div className="flex items-baseline justify-between border-t border-carbon/10 pt-4">
          <span className="font-bold">Ukupno</span>
          <span className="text-2xl font-black" aria-live="polite">
            {formatCena(ukupno)}
          </span>
        </div>
        <label className="flex cursor-pointer gap-3 text-sm">
          <input
            type="checkbox"
            checked={newsletter}
            onChange={(e) => setNewsletter(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-wine"
          />
          Javite mi za nove kolekcije i kupone na email.
        </label>
        <Button type="submit" punaSirina disabled={salje || proverava || kupon.proverava || !zaPorudzbinu.length}>
          {salje ? "Šaljem…" : metod === "KARTICA" ? "Nastavi na plaćanje karticom" : "Poruči"}
        </Button>
        <p className="text-xs text-carbon/60">Cene i zalihe se još jednom proveravaju pri slanju porudžbine.</p>
      </aside>
    </form>
  );
}
