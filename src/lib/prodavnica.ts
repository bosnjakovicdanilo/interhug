// Filteri prodavnice u URL-u (zadatak 15). Fajl ne uvozi bazu, pa sme i u klijentske komponente.
// Nazivi parametara su isti kao za GET /api/products:
//   /prodavnica/majice?velicina=M,L&boja=crna&cenaDo=3000&sort=cena-rastuce
import { formatCena } from "@/lib/format";
import type { Sortiranje } from "@/lib/katalog";

export type StanjeFiltera = {
  velicine: string[];
  boje: string[]; // mala slova bez kvačica: „Bež“ -> „bez“
  cenaOd?: number;
  cenaDo?: number;
  sort: Sortiranje;
};

export type OpcijaBoje = { vrednost: string; naziv: string; hex: string };

export type OpcijeFiltera = {
  velicine: string[];
  boje: OpcijaBoje[];
  cena: { min: number; max: number } | null;
};

// Dovoljno za strelice levo i desno u prozoru proizvoda.
export type ProizvodURedu = { slug: string; naziv: string };

export const PRAZNI_FILTERI: StanjeFiltera = { velicine: [], boje: [], sort: "preporuceno" };

export const OPCIJE_SORTIRANJA: { vrednost: Sortiranje; naziv: string }[] = [
  { vrednost: "preporuceno", naziv: "Preporučeno" },
  { vrednost: "najnovije", naziv: "Najnovije" },
  { vrednost: "cena-rastuce", naziv: "Cena: rastuće" },
  { vrednost: "cena-opadajuce", naziv: "Cena: opadajuće" },
  { vrednost: "naziv", naziv: "Naziv: A–Š" },
];

export function brojAktivnih(f: StanjeFiltera) {
  const cena = f.cenaOd !== undefined || f.cenaDo !== undefined ? 1 : 0;
  return f.velicine.length + f.boje.length + cena;
}

// Ponuđeni rasponi cena. U URL-u su to i dalje cenaOd i cenaDo, pa rade i linkovi sa drugim iznosima.
export const RASPONI_CENA: { naziv: string; cenaOd?: number; cenaDo?: number }[] = [
  { naziv: "do 1.500", cenaDo: 1500 },
  { naziv: "1.500 do 3.000", cenaOd: 1500, cenaDo: 3000 },
  { naziv: "preko 3.000", cenaOd: 3000 },
];

export function opisCene({ cenaOd, cenaDo }: Pick<StanjeFiltera, "cenaOd" | "cenaDo">) {
  if (cenaOd !== undefined && cenaDo !== undefined) return `${formatCena(cenaOd)} – ${formatCena(cenaDo)}`;
  return cenaOd !== undefined ? `Od ${formatCena(cenaOd)}` : `Do ${formatCena(cenaDo!)}`;
}

export function linkProdavnice(kategorija: string | undefined, f: StanjeFiltera, strana = 1) {
  const lista = (vrednosti: string[]) => vrednosti.map(encodeURIComponent).join(",");
  const delovi: string[] = [];
  if (f.velicine.length) delovi.push(`velicina=${lista(f.velicine)}`);
  if (f.boje.length) delovi.push(`boja=${lista(f.boje)}`);
  if (f.cenaOd !== undefined) delovi.push(`cenaOd=${f.cenaOd}`);
  if (f.cenaDo !== undefined) delovi.push(`cenaDo=${f.cenaDo}`);
  if (f.sort !== "preporuceno") delovi.push(`sort=${f.sort}`);
  if (strana > 1) delovi.push(`page=${strana}`);

  const putanja = kategorija ? `/prodavnica/${encodeURIComponent(kategorija)}` : "/prodavnica";
  return delovi.length ? `${putanja}?${delovi.join("&")}` : putanja;
}

// 1 proizvod, 2 proizvoda, 11 proizvoda, 21 proizvod
export function brojProizvoda(n: number) {
  return `${n} ${n % 10 === 1 && n % 100 !== 11 ? "proizvod" : "proizvoda"}`;
}
