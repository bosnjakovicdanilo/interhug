"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { RiAddLine, RiArrowLeftLine, RiCloseLine, RiUploadCloud2Line } from "@remixicon/react";
import { Button, Input, Select } from "@/components/ui";
import { napraviSlug } from "@/lib/slug";
import { adminApi, porukaGreske } from "./api";

export type Boja = { naziv: string; hex: string };

export type PocetniProizvod = {
  id: string;
  naziv: string;
  slug: string;
  sifra: string;
  kratakOpis: string;
  opis: string;
  cena: number;
  kategorijaId: string;
  kolekcija: string | null;
  materijal: string | null;
  slike: string[];
  boje: Boja[];
  istaknut: boolean;
  aktivan: boolean;
};

type Props = {
  kategorije: { id: string; naziv: string }[];
  poznateBoje: Boja[]; // boje koje već postoje u katalogu, za brzo dodavanje
  proizvod?: PocetniProizvod; // bez ovoga forma pravi nov proizvod
};

const polje = "rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-3 text-base font-medium outline-none transition focus:border-wine";

function Tekst({ label, opis, ...props }: { label: string; opis?: string } & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <textarea id={id} className={`${polje} min-h-24 resize-y`} {...props} />
      {opis && <p className="text-sm text-carbon/60">{opis}</p>}
    </div>
  );
}

function Odeljak({ naslov, opis, children }: { naslov: string; opis?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-snow p-5 sm:p-6">
      <h2 className="text-lg font-black uppercase">{naslov}</h2>
      {opis && <p className="mt-1 text-sm text-carbon/60">{opis}</p>}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function FormaProizvoda({ kategorije, poznateBoje, proizvod }: Props) {
  const router = useRouter();
  const izmena = Boolean(proizvod);

  const [naziv, setNaziv] = useState(proizvod?.naziv ?? "");
  const [sifra, setSifra] = useState(proizvod?.sifra ?? "");
  const [slug, setSlug] = useState(proizvod?.slug ?? "");
  // Kod novog proizvoda slug se sam pravi iz naziva, dok ga ne promeniš ručno.
  const [slugRucno, setSlugRucno] = useState(izmena);
  const [kategorijaId, setKategorijaId] = useState(proizvod?.kategorijaId ?? "");
  const [cena, setCena] = useState(proizvod ? String(proizvod.cena) : "");
  const [kolekcija, setKolekcija] = useState(proizvod?.kolekcija ?? "");
  const [materijal, setMaterijal] = useState(proizvod?.materijal ?? "");
  const [kratakOpis, setKratakOpis] = useState(proizvod?.kratakOpis ?? "");
  const [opis, setOpis] = useState(proizvod?.opis ?? "");
  const [boje, setBoje] = useState<Boja[]>(proizvod?.boje ?? []);
  const [slike, setSlike] = useState<string[]>(proizvod?.slike ?? []);
  const [istaknut, setIstaknut] = useState(proizvod?.istaknut ?? false);
  const [aktivan, setAktivan] = useState(proizvod?.aktivan ?? true);

  const [novaBoja, setNovaBoja] = useState<Boja>({ naziv: "", hex: "#7F1416" });
  const [salje, setSalje] = useState(false);
  const [otpremanje, setOtpremanje] = useState(false);
  const [poruka, setPoruka] = useState<{ tip: "greska" | "uspeh"; tekst: string } | null>(null);
  const fajlRef = useRef<HTMLInputElement>(null);

  const slugZaPrikaz = slugRucno ? slug : napraviSlug(naziv);

  function dodajBoju(b: Boja) {
    const n = b.naziv.trim();
    if (!n) return;
    if (boje.some((x) => x.naziv.toLowerCase() === n.toLowerCase())) return;
    setBoje([...boje, { naziv: n, hex: b.hex.toUpperCase() }]);
    setNovaBoja({ naziv: "", hex: novaBoja.hex });
  }

  async function otpremi(fajlovi: FileList | null) {
    if (!fajlovi?.length) return;
    setOtpremanje(true);
    setPoruka(null);
    try {
      const nove: string[] = [];
      for (const f of Array.from(fajlovi)) {
        const fd = new FormData();
        fd.append("slika", f);
        const { putanja } = await adminApi<{ putanja: string }>("/api/admin/upload", "POST", fd);
        nove.push(putanja);
      }
      setSlike((s) => [...s, ...nove].slice(0, 10));
    } catch (g) {
      setPoruka({ tip: "greska", tekst: porukaGreske(g) });
    } finally {
      setOtpremanje(false);
      if (fajlRef.current) fajlRef.current.value = "";
    }
  }

  async function sacuvaj(e: FormEvent) {
    e.preventDefault();
    setSalje(true);
    setPoruka(null);
    const telo = {
      naziv,
      sifra,
      slug: slugZaPrikaz,
      kategorijaId,
      cena: Number(cena),
      kolekcija: kolekcija || null,
      materijal: materijal || null,
      kratakOpis,
      opis,
      boje,
      slike,
      istaknut,
      aktivan,
    };
    try {
      if (proizvod) {
        await adminApi(`/api/admin/products/${proizvod.id}`, "PUT", telo);
        setPoruka({ tip: "uspeh", tekst: "Izmene su sačuvane." });
        router.refresh();
      } else {
        const novi = await adminApi<{ id: string }>("/api/admin/products", "POST", telo);
        router.push(`/admin/proizvodi/${novi.id}?novo=1`);
        router.refresh();
        return;
      }
    } catch (g) {
      setPoruka({ tip: "greska", tekst: porukaGreske(g) });
    }
    setSalje(false);
  }

  const ponudjeneBoje = poznateBoje.filter((b) => !boje.some((x) => x.naziv === b.naziv));

  return (
    <form onSubmit={sacuvaj} className="flex flex-col gap-5" noValidate>
      <Odeljak naslov="Osnovno">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
          <Input label="Naziv" value={naziv} onChange={(e) => setNaziv(e.target.value)} maxLength={150} required />
          <Input
            label="Šifra"
            value={sifra}
            onChange={(e) => setSifra(e.target.value.toUpperCase())}
            placeholder="TEE 04"
            maxLength={20}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Input
            label="Slug (adresa proizvoda)"
            value={slugZaPrikaz}
            onChange={(e) => {
              setSlugRucno(true);
              setSlug(e.target.value.toLowerCase());
            }}
            maxLength={160}
          />
          <p className="text-sm text-carbon/60">
            Stranica proizvoda: <code>/proizvodi/{slugZaPrikaz || "…"}</code>
            {!izmena && !slugRucno && " · pravi se sam iz naziva"}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Kategorija"
            value={kategorijaId}
            onChange={(e) => setKategorijaId(e.target.value)}
            prazno="Izaberi kategoriju"
            opcije={kategorije.map((k) => ({ vrednost: k.id, naziv: k.naziv }))}
          />
          <Input
            label="Cena (RSD)"
            type="number"
            inputMode="numeric"
            min={1}
            step={10}
            value={cena}
            onChange={(e) => setCena(e.target.value)}
            required
          />
          <Input label="Kolekcija" value={kolekcija} onChange={(e) => setKolekcija(e.target.value)} placeholder="Zima 2026/27" maxLength={100} />
          <Input label="Materijal" value={materijal} onChange={(e) => setMaterijal(e.target.value)} placeholder="100% pamuk, 220 g/m²" maxLength={200} />
        </div>
      </Odeljak>

      <Odeljak naslov="Opis">
        <Tekst
          label="Kratak opis"
          value={kratakOpis}
          onChange={(e) => setKratakOpis(e.target.value)}
          maxLength={300}
          rows={2}
          opis={`Ide na karticu proizvoda. ${kratakOpis.length}/300`}
        />
        <Tekst label="Opis" value={opis} onChange={(e) => setOpis(e.target.value)} maxLength={5000} rows={6} />
      </Odeljak>

      <Odeljak naslov="Boje" opis="Bar jedna. Varijante (veličina × boja) se prave od ovih boja.">
        {boje.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {boje.map((b) => (
              <li key={b.naziv} className="flex items-center gap-2 rounded-full border border-carbon/15 py-1 pl-1.5 pr-1 text-sm font-bold">
                <span className="size-6 rounded-full border border-carbon/20" style={{ backgroundColor: b.hex }} aria-hidden />
                {b.naziv}
                <button
                  type="button"
                  onClick={() => setBoje(boje.filter((x) => x.naziv !== b.naziv))}
                  aria-label={`Ukloni boju ${b.naziv}`}
                  className="grid size-6 place-items-center rounded-full hover:bg-paper-dark"
                >
                  <RiCloseLine className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {ponudjeneBoje.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-carbon/60">Brzo dodaj:</span>
            {ponudjeneBoje.map((b) => (
              <button
                key={b.naziv}
                type="button"
                onClick={() => dodajBoju(b)}
                className="flex items-center gap-1.5 rounded-full border border-dashed border-carbon/30 py-1 pl-1 pr-3 font-bold hover:border-wine"
              >
                <span className="size-5 rounded-full border border-carbon/20" style={{ backgroundColor: b.hex }} aria-hidden />
                {b.naziv}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-end gap-2">
          <Input
            label="Nova boja"
            value={novaBoja.naziv}
            onChange={(e) => setNovaBoja({ ...novaBoja, naziv: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                dodajBoju(novaBoja);
              }
            }}
            placeholder="npr. Siva"
            maxLength={50}
          />
          <label className="flex h-[50px] items-center gap-2 rounded-xl border-[1.5px] border-carbon/15 bg-snow px-3 text-sm font-bold">
            <input
              type="color"
              value={novaBoja.hex}
              onChange={(e) => setNovaBoja({ ...novaBoja, hex: e.target.value })}
              className="size-7 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label="Nijansa nove boje"
            />
            {novaBoja.hex.toUpperCase()}
          </label>
          <Button type="button" varijanta="secondary" onClick={() => dodajBoju(novaBoja)} disabled={!novaBoja.naziv.trim()}>
            <RiAddLine className="size-4" /> Dodaj
          </Button>
        </div>
      </Odeljak>

      <Odeljak naslov="Slike" opis="JPG, PNG ili WebP do 5 MB. Prva slika je glavna (ide na karticu).">
        {slike.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {slike.map((s, i) => (
              <li key={s} className="relative overflow-hidden rounded-xl border border-carbon/10 bg-paper">
                <div className="relative aspect-[4/5]">
                  <Image src={s} alt={`Slika ${i + 1}`} fill sizes="200px" className="object-contain p-2" />
                </div>
                <div className="flex items-center justify-between gap-1 border-t border-carbon/10 bg-snow px-2 py-1.5 text-xs font-bold">
                  {i === 0 ? (
                    <span className="text-wine">Glavna</span>
                  ) : (
                    <button type="button" className="hover:text-wine" onClick={() => setSlike([s, ...slike.filter((x) => x !== s)])}>
                      Postavi kao glavnu
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Ukloni sliku ${i + 1}`}
                    className="grid size-7 place-items-center rounded-full hover:bg-paper-dark"
                    onClick={() => setSlike(slike.filter((x) => x !== s))}
                  >
                    <RiCloseLine className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div>
          <input
            ref={fajlRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            id="slike-proizvoda"
            onChange={(e) => otpremi(e.target.files)}
          />
          <label
            htmlFor="slike-proizvoda"
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-carbon px-5 py-3 text-sm font-bold uppercase tracking-wider hover:bg-carbon hover:text-snow ${
              otpremanje || slike.length >= 10 ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <RiUploadCloud2Line className="size-5" />
            {otpremanje ? "Otpremam…" : "Dodaj slike"}
          </label>
        </div>
      </Odeljak>

      <Odeljak naslov="Prikaz u prodavnici">
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={aktivan} onChange={(e) => setAktivan(e.target.checked)} className="mt-1 size-5 accent-wine" />
          <span>
            <span className="block font-bold">Aktivan</span>
            <span className="text-sm text-carbon/60">Sakriven proizvod se ne vidi u prodavnici, ali ostaje u bazi.</span>
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={istaknut} onChange={(e) => setIstaknut(e.target.checked)} className="mt-1 size-5 accent-wine" />
          <span>
            <span className="block font-bold">Istaknut</span>
            <span className="text-sm text-carbon/60">Prikazuje se na početnoj strani.</span>
          </span>
        </label>
      </Odeljak>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-carbon/10 bg-paper/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border-0 sm:px-0">
        <Button type="submit" disabled={salje || otpremanje} aria-busy={salje}>
          {salje ? "Čuvam…" : izmena ? "Sačuvaj izmene" : "Napravi proizvod"}
        </Button>
        <Button type="button" varijanta="ghost" onClick={() => router.push("/admin/proizvodi")}>
          <RiArrowLeftLine className="size-4" /> Nazad na listu
        </Button>
        {poruka && (
          <p
            role={poruka.tip === "greska" ? "alert" : "status"}
            className={`text-sm font-bold ${poruka.tip === "greska" ? "text-crimson" : "text-sea-green"}`}
          >
            {poruka.tekst}
          </p>
        )}
      </div>
    </form>
  );
}
