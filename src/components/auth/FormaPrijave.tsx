"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button, Input } from "@/components/ui";
import { ApiGreska, bezbednaPutanja, useAuth } from "./AuthProvider";

export function FormaPrijave() {
  const { status, prijava } = useAuth();
  const router = useRouter();
  const sledeca = bezbednaPutanja(useSearchParams().get("sledeca"));

  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [greske, setGreske] = useState<{ email?: string; lozinka?: string; opsta?: string }>({});
  const [salje, setSalje] = useState(false);

  // Već prijavljen korisnik nema šta da traži na ovoj stranici.
  useEffect(() => {
    if (status === "prijavljen" && !salje) router.replace(sledeca);
  }, [status, salje, router, sledeca]);

  async function posalji(e: FormEvent) {
    e.preventDefault();
    const nove: typeof greske = {};
    if (!email.trim()) nove.email = "Email je obavezan.";
    if (!lozinka) nove.lozinka = "Lozinka je obavezna.";
    setGreske(nove);
    if (Object.keys(nove).length) return;

    setSalje(true);
    try {
      await prijava(email, lozinka);
      router.replace(sledeca);
      router.refresh();
    } catch (g) {
      setGreske(
        g instanceof ApiGreska && g.message.startsWith("Email")
          ? { email: g.message }
          : { opsta: g instanceof Error ? g.message : "Prijava nije uspela." },
      );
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
      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        greska={greske.email}
        required
      />
      <Input
        label="Lozinka"
        type="password"
        name="lozinka"
        autoComplete="current-password"
        value={lozinka}
        onChange={(e) => setLozinka(e.target.value)}
        greska={greske.lozinka}
        required
      />
      <Button type="submit" punaSirina disabled={salje} aria-busy={salje}>
        {salje ? "Prijavljujem…" : "Prijavi se"}
      </Button>
      <p className="text-center text-sm text-carbon/70">
        Nemaš nalog?{" "}
        <Link
          href={sledeca === "/" ? "/registracija" : `/registracija?sledeca=${encodeURIComponent(sledeca)}`}
          className="font-bold text-wine underline-offset-4 hover:underline"
        >
          Registruj se
        </Link>
      </p>
    </form>
  );
}
