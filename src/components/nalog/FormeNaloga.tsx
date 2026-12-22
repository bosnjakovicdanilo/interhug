"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button, Input } from "@/components/ui";

type Odgovor = { error?: { message?: string } };

function Poruke({ greska, uspeh }: { greska: string | null; uspeh: string | null }) {
  return (
    <>
      {greska && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
      {uspeh && (
        <p role="status" className="text-sm font-medium text-pine-teal">
          {uspeh}
        </p>
      )}
    </>
  );
}

const okvir = "flex max-w-3xl flex-col gap-4 border-t-2 border-dashed border-carbon/15 pt-7";

export function FormaPodataka({ pocetno }: { pocetno: { ime: string; prezime: string; email: string } }) {
  const { osvezi } = useAuth();
  const router = useRouter();
  const [p, setP] = useState(pocetno);
  const [sacuvanEmail, setSacuvanEmail] = useState(pocetno.email);
  const [lozinka, setLozinka] = useState("");
  const [greska, setGreska] = useState<string | null>(null);
  const [uspeh, setUspeh] = useState<string | null>(null);
  const [salje, setSalje] = useState(false);
  const menjaEmail = p.email.trim().toLowerCase() !== sacuvanEmail;

  async function sacuvaj(e: FormEvent) {
    e.preventDefault();
    setGreska(null);
    setUspeh(null);
    setSalje(true);
    try {
      const r = await fetch("/api/nalog/podaci", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...p, lozinka: menjaEmail ? lozinka : undefined }),
      });
      const telo = (await r.json().catch(() => ({}))) as Odgovor & { data?: { korisnik: typeof pocetno } };
      if (!r.ok || !telo.data) {
        setGreska(telo.error?.message ?? "Podaci nisu sačuvani. Pokušaj ponovo.");
        return;
      }
      const { ime, prezime, email } = telo.data.korisnik;
      setP({ ime, prezime, email });
      setSacuvanEmail(email);
      setLozinka("");
      setUspeh("Podaci su sačuvani.");
      await osvezi(); // ime i email u headeru
      router.refresh();
    } catch {
      setGreska("Nema veze sa serverom. Pokušaj ponovo.");
    } finally {
      setSalje(false);
    }
  }

  const polje = (k: keyof typeof p) => (e: { target: { value: string } }) => setP((s) => ({ ...s, [k]: e.target.value }));

  return (
    <form onSubmit={sacuvaj} className={okvir}>
      <h2 className="text-xl font-black uppercase">Lični podaci</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Ime" required maxLength={100} autoComplete="given-name" value={p.ime} onChange={polje("ime")} />
        <Input label="Prezime" required maxLength={100} autoComplete="family-name" value={p.prezime} onChange={polje("prezime")} />
      </div>
      <Input label="Email" type="email" required maxLength={255} autoComplete="email" value={p.email} onChange={polje("email")} />
      {menjaEmail && (
        <Input
          label="Trenutna lozinka (potrebna za promenu emaila)"
          type="password"
          required
          autoComplete="current-password"
          value={lozinka}
          onChange={(e) => setLozinka(e.target.value)}
        />
      )}
      <Poruke greska={greska} uspeh={uspeh} />
      <div>
        <Button type="submit" disabled={salje}>
          {salje ? "Čuvam…" : "Sačuvaj podatke"}
        </Button>
      </div>
    </form>
  );
}

const PRAZNO = { staraLozinka: "", novaLozinka: "", potvrdaLozinke: "" };

export function FormaLozinke() {
  const [p, setP] = useState(PRAZNO);
  const [greska, setGreska] = useState<string | null>(null);
  const [uspeh, setUspeh] = useState<string | null>(null);
  const [salje, setSalje] = useState(false);

  async function promeni(e: FormEvent) {
    e.preventDefault();
    setGreska(null);
    setUspeh(null);
    if (p.novaLozinka !== p.potvrdaLozinke) return setGreska("Nove lozinke se ne poklapaju.");
    setSalje(true);
    try {
      const r = await fetch("/api/nalog/lozinka", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(p),
      });
      const telo = (await r.json().catch(() => ({}))) as Odgovor;
      if (!r.ok) {
        setGreska(telo.error?.message ?? "Lozinka nije promenjena. Pokušaj ponovo.");
        return;
      }
      setP(PRAZNO);
      setUspeh("Lozinka je promenjena.");
    } catch {
      setGreska("Nema veze sa serverom. Pokušaj ponovo.");
    } finally {
      setSalje(false);
    }
  }

  const polje = (k: keyof typeof PRAZNO) => (e: { target: { value: string } }) => setP((s) => ({ ...s, [k]: e.target.value }));

  return (
    <form onSubmit={promeni} className={okvir}>
      <h2 className="text-xl font-black uppercase">Promena lozinke</h2>
      <Input label="Trenutna lozinka" type="password" required autoComplete="current-password" value={p.staraLozinka} onChange={polje("staraLozinka")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nova lozinka" type="password" required minLength={8} autoComplete="new-password" value={p.novaLozinka} onChange={polje("novaLozinka")} />
        <Input label="Ponovi novu lozinku" type="password" required minLength={8} autoComplete="new-password" value={p.potvrdaLozinke} onChange={polje("potvrdaLozinke")} />
      </div>
      <p className="-mt-2 text-sm text-carbon/70">Najmanje 8 znakova.</p>
      <Poruke greska={greska} uspeh={uspeh} />
      <div>
        <Button type="submit" disabled={salje}>
          {salje ? "Menjam…" : "Promeni lozinku"}
        </Button>
      </div>
    </form>
  );
}
