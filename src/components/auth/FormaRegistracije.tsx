"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button, Input } from "@/components/ui";
import { bezbednaPutanja, useAuth } from "./AuthProvider";

type Polje = "ime" | "prezime" | "email" | "lozinka" | "potvrdaLozinke";
type Greske = Partial<Record<Polje | "opsta", string>>;

const MIN_LOZINKA = 8;

// Poruke sa servera počinju nazivom polja („Email je obavezan.“), pa ih tako vezujemo za polje.
function poljeIzPoruke(poruka: string): Polje | "opsta" {
  if (poruka.startsWith("Ime")) return "ime";
  if (poruka.startsWith("Prezime")) return "prezime";
  if (poruka.startsWith("Email") || poruka.startsWith("Nalog sa ovim emailom")) return "email";
  if (poruka.startsWith("Lozinke se")) return "potvrdaLozinke";
  if (poruka.startsWith("Lozinka")) return "lozinka";
  return "opsta";
}

export function FormaRegistracije() {
  const { status, registracija } = useAuth();
  const router = useRouter();
  const sledeca = bezbednaPutanja(useSearchParams().get("sledeca"));

  const [podaci, setPodaci] = useState({ ime: "", prezime: "", email: "", lozinka: "", potvrdaLozinke: "" });
  const [greske, setGreske] = useState<Greske>({});
  const [salje, setSalje] = useState(false);

  useEffect(() => {
    if (status === "prijavljen" && !salje) router.replace(sledeca);
  }, [status, salje, router, sledeca]);

  const promeni = (polje: Polje) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPodaci((p) => ({ ...p, [polje]: e.target.value }));

  async function posalji(e: FormEvent) {
    e.preventDefault();
    const nove: Greske = {};
    if (!podaci.ime.trim()) nove.ime = "Ime je obavezno.";
    if (!podaci.prezime.trim()) nove.prezime = "Prezime je obavezno.";
    if (!podaci.email.trim()) nove.email = "Email je obavezan.";
    if (podaci.lozinka.length < MIN_LOZINKA) nove.lozinka = `Lozinka mora imati najmanje ${MIN_LOZINKA} znakova.`;
    if (podaci.potvrdaLozinke !== podaci.lozinka) nove.potvrdaLozinke = "Lozinke se ne poklapaju.";
    setGreske(nove);
    if (Object.keys(nove).length) return;

    setSalje(true);
    try {
      await registracija(podaci);
      router.replace(sledeca);
      router.refresh();
    } catch (g) {
      const poruka = g instanceof Error ? g.message : "Registracija nije uspela.";
      setGreske({ [poljeIzPoruke(poruka)]: poruka });
      setSalje(false);
    }
  }

  return (
    <form onSubmit={posalji} noValidate className="flex flex-col gap-5">
      {greske.opsta && (
        <p role="alert" className="rounded-xl border-[1.5px] border-crimson/40 bg-crimson/10 px-4 py-3 text-sm font-medium text-wine">
          {greske.opsta}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Ime" name="ime" autoComplete="given-name" value={podaci.ime} onChange={promeni("ime")} greska={greske.ime} maxLength={100} required />
        <Input label="Prezime" name="prezime" autoComplete="family-name" value={podaci.prezime} onChange={promeni("prezime")} greska={greske.prezime} maxLength={100} required />
      </div>
      <Input label="Email" type="email" name="email" autoComplete="email" inputMode="email" value={podaci.email} onChange={promeni("email")} greska={greske.email} required />
      <Input
        label="Lozinka"
        type="password"
        name="lozinka"
        autoComplete="new-password"
        value={podaci.lozinka}
        onChange={promeni("lozinka")}
        greska={greske.lozinka}
        placeholder={`Najmanje ${MIN_LOZINKA} znakova`}
        required
      />
      <Input
        label="Ponovi lozinku"
        type="password"
        name="potvrdaLozinke"
        autoComplete="new-password"
        value={podaci.potvrdaLozinke}
        onChange={promeni("potvrdaLozinke")}
        greska={greske.potvrdaLozinke}
        required
      />
      <Button type="submit" punaSirina disabled={salje} aria-busy={salje}>
        {salje ? "Pravim nalog…" : "Napravi nalog"}
      </Button>
      <p className="text-center text-sm text-carbon/70">
        Već imaš nalog?{" "}
        <Link
          href={sledeca === "/" ? "/prijava" : `/prijava?sledeca=${encodeURIComponent(sledeca)}`}
          className="font-bold text-wine underline-offset-4 hover:underline"
        >
          Prijavi se
        </Link>
      </p>
    </form>
  );
}
