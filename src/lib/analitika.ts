// Analitika prodaje (zadatak 30): prihod, porudžbine, najprodavaniji proizvodi i statusi.
// Otkazane porudžbine se ne računaju u prihod ni u prodate komade, ali se vide u statusima.
// Dani i meseci se računaju po beogradskom vremenu (u bazi je vreme u UTC-u).
import { and, desc, eq, gte, lt, ne, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { porudzbina, statusPorudzbineEnum, stavkaPorudzbine, type MetodPlacanja, type StatusPorudzbine } from "@/db/schema";

export const PERIODI = [
  { vrednost: "7", naziv: "7 dana", dana: 7 },
  { vrednost: "30", naziv: "30 dana", dana: 30 },
  { vrednost: "90", naziv: "90 dana", dana: 90 },
  { vrednost: "sve", naziv: "Sve", dana: null },
] as const;
export type Period = (typeof PERIODI)[number]["vrednost"];
export const PODRAZUMEVAN_PERIOD: Period = "30";

const ZONA = "Europe/Belgrade";
// Zona je upisana direktno u SQL (ne kao parametar), da bi isti izraz u SELECT-u i GROUP BY-u bio identičan.
const ZONA_SQL = sql.raw(`'${ZONA}'`);
// Datum porudžbine kao dan u Beogradu, npr. 2026-12-21
const lokalniDan = sql`((${porudzbina.datumKreiranja} at time zone 'UTC') at time zone ${ZONA_SQL})::date`;
const lokalniMesec = sql`to_char((${porudzbina.datumKreiranja} at time zone 'UTC') at time zone ${ZONA_SQL}, 'YYYY-MM')`;
const nijeOtkazana = ne(porudzbina.status, "OTKAZANA");

// Današnji dan u Beogradu kao „YYYY-MM-DD“
function danasUBeogradu(sada = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(sada);
}
function pomeriDan(dan: string, za: number) {
  const d = new Date(`${dan}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + za);
  return d.toISOString().slice(0, 10);
}

export type Kpi = { prihod: number; porudzbina: number; prosecnaKorpa: number; komada: number };

async function kpi(uslov: SQL | undefined): Promise<Kpi> {
  const [r] = await db
    .select({
      prihod: sql<number>`coalesce(sum(${porudzbina.ukupno}), 0)::int`,
      porudzbina: sql<number>`count(*)::int`,
    })
    .from(porudzbina)
    .where(and(nijeOtkazana, uslov));
  const [k] = await db
    .select({ komada: sql<number>`coalesce(sum(${stavkaPorudzbine.kolicina}), 0)::int` })
    .from(stavkaPorudzbine)
    .innerJoin(porudzbina, eq(stavkaPorudzbine.porudzbinaId, porudzbina.id))
    .where(and(nijeOtkazana, uslov));
  return { ...r, komada: k.komada, prosecnaKorpa: r.porudzbina ? Math.round(r.prihod / r.porudzbina) : 0 };
}

// Uslov „od dana X (uključeno) do dana Y (isključeno)“ po beogradskim danima.
function izmedju(od: string | null, doDana: string | null): SQL | undefined {
  const u: SQL[] = [];
  if (od) u.push(gte(lokalniDan, sql`${od}::date`));
  if (doDana) u.push(lt(lokalniDan, sql`${doDana}::date`));
  return u.length ? and(...u) : undefined;
}

export async function analitika(period: Period) {
  const danas = danasUBeogradu();
  const sutra = pomeriDan(danas, 1);
  const p = PERIODI.find((x) => x.vrednost === period)!;

  // Početak perioda. Za „Sve“ je to dan prve porudžbine.
  let od: string | null = p.dana ? pomeriDan(danas, -(p.dana - 1)) : null;
  if (!od) {
    const [prva] = await db.select({ dan: sql<string>`min(${lokalniDan})::text` }).from(porudzbina);
    od = prva?.dan ?? danas;
  }
  const uPeriodu = izmedju(od, sutra);

  // Prethodni period iste dužine, za poređenje (npr. ovih 30 dana prema prethodnih 30).
  const prethodniOd = p.dana ? pomeriDan(od, -p.dana) : null;
  const [ovaj, prethodni] = await Promise.all([kpi(uPeriodu), prethodniOd ? kpi(izmedju(prethodniOd, od)) : Promise.resolve(null)]);

  // Prihod po danu, sa nulama za dane bez prodaje
  const poDanu = await db
    .select({ dan: sql<string>`${lokalniDan}::text`, prihod: sql<number>`sum(${porudzbina.ukupno})::int`, porudzbina: sql<number>`count(*)::int` })
    .from(porudzbina)
    .where(and(nijeOtkazana, uPeriodu))
    .groupBy(lokalniDan);
  const mapaDana = new Map(poDanu.map((d) => [d.dan, d]));
  const dani: { dan: string; prihod: number; porudzbina: number }[] = [];
  for (let d = od; d <= danas; d = pomeriDan(d, 1)) {
    dani.push({ dan: d, prihod: mapaDana.get(d)?.prihod ?? 0, porudzbina: mapaDana.get(d)?.porudzbina ?? 0 });
  }

  // Prihod po mesecu, uvek poslednjih 6 meseci (ne zavisi od izabranog perioda)
  const prviMesec = `${pomeriDan(danas, -160).slice(0, 7)}-01`;
  const poMesecu = await db
    .select({ mesec: sql<string>`${lokalniMesec}`, prihod: sql<number>`sum(${porudzbina.ukupno})::int`, porudzbina: sql<number>`count(*)::int` })
    .from(porudzbina)
    .where(and(nijeOtkazana, izmedju(prviMesec, sutra)))
    .groupBy(lokalniMesec);
  const mapaMeseci = new Map(poMesecu.map((m) => [m.mesec, m]));
  const meseci: { mesec: string; prihod: number; porudzbina: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(`${danas.slice(0, 7)}-15T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - i);
    const m = d.toISOString().slice(0, 7);
    meseci.push({ mesec: m, prihod: mapaMeseci.get(m)?.prihod ?? 0, porudzbina: mapaMeseci.get(m)?.porudzbina ?? 0 });
  }

  // Najprodavaniji proizvodi po broju komada (prihod je po ceni iz porudžbine, pre popusta)
  const najprodavaniji = await db
    .select({
      proizvodId: stavkaPorudzbine.proizvodId,
      naziv: sql<string>`max(${stavkaPorudzbine.naziv})`,
      sifra: sql<string>`max(${stavkaPorudzbine.sifra})`,
      komada: sql<number>`sum(${stavkaPorudzbine.kolicina})::int`,
      prihod: sql<number>`sum(${stavkaPorudzbine.ukupno})::int`,
    })
    .from(stavkaPorudzbine)
    .innerJoin(porudzbina, eq(stavkaPorudzbine.porudzbinaId, porudzbina.id))
    .where(and(nijeOtkazana, uPeriodu))
    .groupBy(stavkaPorudzbine.proizvodId)
    .orderBy(desc(sql`sum(${stavkaPorudzbine.kolicina})`), desc(sql`sum(${stavkaPorudzbine.ukupno})`))
    .limit(8);

  // Porudžbine po statusu (ovde su i otkazane)
  const statusi = await db
    .select({ status: porudzbina.status, broj: sql<number>`count(*)::int` })
    .from(porudzbina)
    .where(uPeriodu)
    .groupBy(porudzbina.status);
  const poStatusu = statusPorudzbineEnum.enumValues.map((s) => ({
    status: s as StatusPorudzbine,
    broj: statusi.find((x) => x.status === s)?.broj ?? 0,
  }));

  // Način plaćanja
  const placanja = await db
    .select({ metod: porudzbina.metodPlacanja, broj: sql<number>`count(*)::int`, prihod: sql<number>`sum(${porudzbina.ukupno})::int` })
    .from(porudzbina)
    .where(and(nijeOtkazana, uPeriodu))
    .groupBy(porudzbina.metodPlacanja);
  const poPlacanju = (["POUZECEM", "KARTICA", "UPLATNICA"] as MetodPlacanja[]).map((m) => ({
    metod: m,
    broj: placanja.find((x) => x.metod === m)?.broj ?? 0,
    prihod: placanja.find((x) => x.metod === m)?.prihod ?? 0,
  }));

  return { period, od, do: danas, kpi: ovaj, prethodni, dani, meseci, najprodavaniji, poStatusu, poPlacanju };
}

export type Analitika = Awaited<ReturnType<typeof analitika>>;
