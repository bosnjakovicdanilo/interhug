"use client";

import { useState } from "react";
import { ProductCard, type ProductCardProizvod } from "@/components/shop/ProductCard";
import { Badge, Button, Drawer, Input, Modal, RatingStars, Select } from "@/components/ui";

const primeri: ProductCardProizvod[] = [
  { slug: "tee-01-ja-u-sebi", naziv: "Ja u sebi", podnaslov: "Unisex majica", kolekcija: "TEE 01", cena: 1990, slika: "/brand/znak-crni.svg", novo: true, prosecnaOcena: 4.5, brojRecenzija: 12 },
  { slug: "hde-01-zagrli-se", naziv: "Zagrli se", podnaslov: "Unisex duks", kolekcija: "HDE 01", cena: 3990, slika: "/brand/znak-crni.svg", prosecnaOcena: 5, brojRecenzija: 8 },
];

function Odeljak({ naslov, children }: { naslov: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-carbon/15 py-10">
      <h2 className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-carbon/60">{naslov}</h2>
      {children}
    </section>
  );
}

export function Prikaz() {
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [ocena, setOcena] = useState(4);
  const [zelje, setZelje] = useState<string[]>(["hde-01-zagrli-se"]);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <h1 className="mb-8 text-5xl font-black uppercase">Komponente</h1>

      <Odeljak naslov="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Dodaj u korpu</Button>
          <Button varijanta="secondary">Pogledaj više</Button>
          <Button varijanta="ghost">Otkaži</Button>
          <Button velicina="sm">Malo</Button>
          <Button disabled>Nema na stanju</Button>
        </div>
      </Odeljak>

      <Odeljak naslov="Input i Select">
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Input label="Email" type="email" placeholder="ime@primer.rs" />
          <Input label="Lozinka" type="password" greska="Lozinka mora imati bar 8 znakova." />
          <Select
            label="Veličina"
            prazno="Izaberi veličinu"
            opcije={["XS", "S", "M", "L", "XL", "2XL"].map((v) => ({ vrednost: v, naziv: v }))}
          />
        </div>
      </Odeljak>

      <Odeljak naslov="Badge">
        <div className="flex flex-wrap gap-2">
          <Badge>TEE 01</Badge>
          <Badge ton="crimson">Novo</Badge>
          <Badge ton="wine">Rasprodato</Badge>
          <Badge ton="carbon">Limited</Badge>
          <Badge ton="pacific-cyan">Pacific Cyan</Badge>
          <Badge ton="sea-green">Sea Green</Badge>
          <Badge ton="velvet-orchid">Velvet Orchid</Badge>
          <Badge ton="old-rose">Old Rose</Badge>
          <Badge ton="tangerine">Tangerine</Badge>
        </div>
      </Odeljak>

      <Odeljak naslov="RatingStars">
        <div className="flex flex-col gap-3">
          <RatingStars ocena={4.5} brojRecenzija={12} />
          <RatingStars ocena={ocena} onChange={setOcena} velicina="md" />
        </div>
      </Odeljak>

      <Odeljak naslov="Modal i Drawer">
        <div className="flex flex-wrap gap-3">
          <Button varijanta="secondary" onClick={() => setModal(true)}>Otvori modal</Button>
          <Button varijanta="secondary" onClick={() => setDrawer(true)}>Otvori drawer</Button>
        </div>
        <Modal otvoren={modal} onClose={() => setModal(false)} naslov="Tabela veličina">
          <p className="text-carbon/70">Unisex kroj, veličine od XS do 2XL.</p>
        </Modal>
        <Drawer otvoren={drawer} onClose={() => setDrawer(false)} naslov="Korpa" footer={<Button punaSirina>Nastavi na plaćanje</Button>}>
          <p className="text-carbon/70">Korpa je prazna.</p>
        </Drawer>
      </Odeljak>

      <Odeljak naslov="ProductCard">
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {primeri.map((p) => (
            <ProductCard
              key={p.slug}
              proizvod={p}
              wished={zelje.includes(p.slug)}
              onToggleWish={(slug) => setZelje((z) => (z.includes(slug) ? z.filter((s) => s !== slug) : [...z, slug]))}
            />
          ))}
        </div>
      </Odeljak>
    </main>
  );
}
