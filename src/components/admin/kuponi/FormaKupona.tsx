"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";
import { Button, Input, Select } from "@/components/ui";

type Tip = "PROCENAT" | "IZNOS" | "BESPLATNA_DOSTAVA";
const TIPOVI = [
  { vrednost: "PROCENAT", naziv: "Procenat od cene proizvoda" },
  { vrednost: "IZNOS", naziv: "Fiksan iznos u dinarima" },
  { vrednost: "BESPLATNA_DOSTAVA", naziv: "Besplatna dostava" },
];

const PRAZNO = {
  kod: "",
  opis: "",
  tip: "PROCENAT" as Tip,
  vrednost: "",
  minIznosPorudzbine: "",
  vaziOd: "",
  vaziDo: "",
  maxKoriscenja: "",
  maxPoKorisniku: "1",
};

// Nov kupon (zadatak 23). Server ponovo proverava sva polja.
export function FormaKupona() {
  const router = useRouter();
  const [p, setP] = useState(PRAZNO);
  const [greska, setGreska] = useState<string | null>(null);
  const [uspeh, setUspeh] = useState<string | null>(null);
  const [salje, setSalje] = useState(false);

  const postavi = (k: keyof typeof PRAZNO) => (e: { target: { value: string } }) =>
    setP((s) => ({ ...s, [k]: k === "kod" ? e.target.value.toUpperCase() : e.target.value }));

  async function sacuvaj(e: FormEvent) {
    e.preventDefault();
    setGreska(null);
    setUspeh(null);
    setSalje(true);
    try {
      const broj = (v: string) => (v.trim() === "" ? null : Number(v));
      const nov = await adminApi<{ kod: string }>("/api/admin/kuponi", "POST", {
        kod: p.kod,
        opis: p.opis,
        tip: p.tip,
        vrednost: p.tip === "BESPLATNA_DOSTAVA" ? 0 : broj(p.vrednost),
        minIznosPorudzbine: broj(p.minIznosPorudzbine),
        vaziOd: p.vaziOd || null,
        vaziDo: p.vaziDo || null,
        maxKoriscenja: broj(p.maxKoriscenja),
        maxPoKorisniku: broj(p.maxPoKorisniku),
      });
      setUspeh(`Kupon ${nov.kod} je napravljen.`);
      setP(PRAZNO);
      router.refresh();
    } catch (g) {
      setGreska(porukaGreske(g));
    }
    setSalje(false);
  }

  return (
    <form onSubmit={sacuvaj} className="flex flex-col gap-4 rounded-2xl bg-snow p-5 sm:p-6">
      <h2 className="text-xl font-black uppercase">Nov kupon</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Kod" required value={p.kod} onChange={postavi("kod")} placeholder="npr. LETO15" maxLength={40} autoComplete="off" />
        <Select label="Vrsta popusta" opcije={TIPOVI} value={p.tip} onChange={postavi("tip")} />
        {p.tip !== "BESPLATNA_DOSTAVA" && (
          <Input
            label={p.tip === "PROCENAT" ? "Popust (%)" : "Popust (RSD)"}
            type="number"
            required
            min={1}
            max={p.tip === "PROCENAT" ? 100 : undefined}
            value={p.vrednost}
            onChange={postavi("vrednost")}
          />
        )}
        <Input label="Minimalan iznos porudžbine (RSD)" type="number" min={0} value={p.minIznosPorudzbine} onChange={postavi("minIznosPorudzbine")} placeholder="0" />
        <Input label="Važi od" type="date" value={p.vaziOd} onChange={postavi("vaziOd")} />
        <Input label="Važi do" type="date" value={p.vaziDo} onChange={postavi("vaziDo")} />
        <Input label="Ukupno korišćenja" type="number" min={1} value={p.maxKoriscenja} onChange={postavi("maxKoriscenja")} placeholder="bez ograničenja" />
        <Input label="Korišćenja po kupcu" type="number" min={1} value={p.maxPoKorisniku} onChange={postavi("maxPoKorisniku")} placeholder="bez ograničenja" />
      </div>
      <Input label="Opis (vidi ga tim)" value={p.opis} onChange={postavi("opis")} maxLength={200} placeholder="npr. Kampanja za studente" />
      {greska && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
      {uspeh && (
        <p role="status" className="text-sm font-medium text-sea-green">
          {uspeh}
        </p>
      )}
      <div>
        <Button type="submit" disabled={salje}>
          {salje ? "Čuvam…" : "Napravi kupon"}
        </Button>
      </div>
    </form>
  );
}
