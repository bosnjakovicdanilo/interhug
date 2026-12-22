// Upsell i cross-sell (zadatak 18): „Probaj i ovo“ je skuplja varijanta, „Ide uz ovo“ dopuna.
// Prvo idu veze koje su upisane u admin panelu, pa se spisak dopuni iz kataloga.
// Zato svaki proizvod ima oba predloga, i kad mu veze nisu podešene.
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { proizvod, proizvodVeza, varijanta } from "@/db/schema";
import { proizvodiPoIdu, type ProizvodUListi } from "@/lib/katalog";

const U_GRUPI = 2;

export type Povezani = { upsell: ProizvodUListi[]; crossSell: ProizvodUListi[] };

type Kandidat = { id: string; slug: string; cena: number; kategorijaId: string; istaknut: boolean; naStanju: boolean };

// Za stranicu proizvoda ide jedan slug, a za korpu svi proizvodi iz nje. Ono što je već tu se ne predlaže.
export async function povezaniProizvodi(slugovi: string[]): Promise<Povezani> {
  const aktivni: Kandidat[] = await db
    .select({
      id: proizvod.id,
      slug: proizvod.slug,
      cena: proizvod.cena,
      kategorijaId: proizvod.kategorijaId,
      istaknut: proizvod.istaknut,
      naStanju: sql<boolean>`exists (select 1 from ${varijanta} where ${and(sql`${varijanta.proizvodId} = ${proizvod.id}`, sql`${varijanta.zaliha} > 0`)})`,
    })
    .from(proizvod)
    .where(eq(proizvod.aktivan, true));

  const polazni = slugovi.map((s) => aktivni.find((p) => p.slug === s)).filter((p) => p !== undefined);
  if (polazni.length === 0) return { upsell: [], crossSell: [] };

  const ponuda = aktivni.filter((p) => p.naStanju && !polazni.includes(p));
  const veze = await db
    .select({ proizvodId: proizvodVeza.proizvodId, povezanId: proizvodVeza.povezanId, tip: proizvodVeza.tip })
    .from(proizvodVeza)
    .where(
      inArray(
        proizvodVeza.proizvodId,
        polazni.map((p) => p.id),
      ),
    );
  const upisane = (tip: "UPSELL" | "CROSS_SELL") => ponuda.filter((p) => veze.some((v) => v.tip === tip && v.povezanId === p.id));

  const osnova = polazni[0];
  const istaVrsta = (p: Kandidat) => p.kategorijaId === osnova.kategorijaId;
  const razlika = (p: Kandidat) => Math.abs(p.cena - osnova.cena);
  const poBlizini = [...ponuda].sort((a, b) => razlika(a) - razlika(b) || a.slug.localeCompare(b.slug));
  const skuplji = poBlizini.filter((p) => p.cena > osnova.cena);

  // Skuplji iz iste kategorije, pa skuplji iz ostalih, pa (za najskuplji proizvod) najbliži po ceni.
  const crossVeze = upisane("CROSS_SELL");
  const upsell = prvih([
    ...upisane("UPSELL"),
    ...[...skuplji.filter(istaVrsta), ...skuplji, ...poBlizini].filter((p) => !crossVeze.includes(p)),
  ]);

  // Dopuna je iz druge kategorije: uz majicu čarape, uz šolju majica.
  const izDrugih = ponuda.filter((p) => !istaVrsta(p)).sort((a, b) => Number(b.istaknut) - Number(a.istaknut) || a.cena - b.cena);
  const crossSell = prvih([...crossVeze, ...izDrugih, ...poBlizini].filter((p) => !upsell.includes(p)));

  const proizvodi = await proizvodiPoIdu([...upsell, ...crossSell].map((p) => p.id));
  const izaberi = (grupa: Kandidat[]) => proizvodi.filter((p) => grupa.some((g) => g.id === p.id));
  return { upsell: izaberi(upsell), crossSell: izaberi(crossSell) };
}

function prvih(lista: Kandidat[]) {
  return [...new Set(lista)].slice(0, U_GRUPI);
}
