// Porudžbine u admin panelu (zadatak 28): lista, detalji i promena statusa.
// Pravljenje porudžbina je u lib/porudzbine.ts (Tamarin zadatak 21).
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  iskoriscenjeKupona,
  kupon,
  porudzbina,
  statusPorudzbineEnum,
  stavkaPorudzbine,
  varijanta,
  type StatusPorudzbine,
} from "@/db/schema";

export const STATUSI = statusPorudzbineEnum.enumValues;

// Koji status može da ide posle kog. Pouzećem se plaća kuriru, pa NOVA može odmah u POSLATA.
// Isporučena i otkazana porudžbina su završene i više se ne menjaju.
export const DOZVOLJENI_PRELAZI: Record<StatusPorudzbine, StatusPorudzbine[]> = {
  NOVA: ["PLACENA", "POSLATA", "OTKAZANA"],
  PLACENA: ["POSLATA", "OTKAZANA"],
  POSLATA: ["ISPORUCENA"],
  ISPORUCENA: [],
  OTKAZANA: [],
};

export class GreskaPorudzbine extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export const PO_STRANI = 20;

export type FilteriPorudzbina = { status?: StatusPorudzbine; q?: string; page: number };

function uslovi({ status, q }: FilteriPorudzbina): SQL | undefined {
  const u: SQL[] = [];
  if (status) u.push(eq(porudzbina.status, status));
  if (q) {
    const izraz = `%${q.replace(/[\\%_]/g, (z) => `\\${z}`)}%`;
    u.push(
      or(
        ilike(porudzbina.broj, izraz),
        ilike(porudzbina.email, izraz),
        ilike(sql`${porudzbina.ime} || ' ' || ${porudzbina.prezime}`, izraz),
        ilike(porudzbina.telefon, izraz),
      )!,
    );
  }
  return u.length ? and(...u) : undefined;
}

export async function listaPorudzbina(f: FilteriPorudzbina) {
  const gde = uslovi(f);
  const [{ ukupno }] = await db.select({ ukupno: count() }).from(porudzbina).where(gde);
  const redovi = await db
    .select({
      id: porudzbina.id,
      broj: porudzbina.broj,
      ime: porudzbina.ime,
      prezime: porudzbina.prezime,
      email: porudzbina.email,
      grad: porudzbina.grad,
      status: porudzbina.status,
      metodPlacanja: porudzbina.metodPlacanja,
      ukupno: porudzbina.ukupno,
      kuponKod: porudzbina.kuponKod,
      gost: sql<boolean>`${porudzbina.korisnikId} is null`,
      datumKreiranja: porudzbina.datumKreiranja,
      // „porudzbina“.„id“ je napisan ručno, jer bi ga Drizzle u podupitu napisao bez imena tabele.
      brojKomada: sql<number>`(select coalesce(sum(${stavkaPorudzbine.kolicina}), 0)::int from ${stavkaPorudzbine} where ${stavkaPorudzbine.porudzbinaId} = "porudzbina"."id")`,
    })
    .from(porudzbina)
    .where(gde)
    .orderBy(desc(porudzbina.datumKreiranja), asc(porudzbina.broj))
    .limit(PO_STRANI)
    .offset((f.page - 1) * PO_STRANI);

  return {
    porudzbine: redovi,
    meta: { page: f.page, limit: PO_STRANI, total: ukupno, totalPages: Math.max(1, Math.ceil(ukupno / PO_STRANI)) },
  };
}

export type PorudzbinaUListi = Awaited<ReturnType<typeof listaPorudzbina>>["porudzbine"][number];

// Koliko porudžbina ima u svakom statusu (za filter i pregled).
export async function brojPoStatusu(): Promise<Record<StatusPorudzbine, number>> {
  const redovi = await db
    .select({ status: porudzbina.status, broj: count() })
    .from(porudzbina)
    .groupBy(porudzbina.status);
  const rez = Object.fromEntries(STATUSI.map((s) => [s, 0])) as Record<StatusPorudzbine, number>;
  for (const r of redovi) rez[r.status] = r.broj;
  return rez;
}

export async function porudzbinaZaAdmina(id: string) {
  const [p] = await db.select().from(porudzbina).where(eq(porudzbina.id, id)).limit(1);
  if (!p) return null;
  const stavke = await db
    .select()
    .from(stavkaPorudzbine)
    .where(eq(stavkaPorudzbine.porudzbinaId, id))
    .orderBy(asc(stavkaPorudzbine.naziv));
  // Heš gostovog tokena nikad ne napušta server.
  const { tokenGostaHes: _token, ...bezTokena } = p;
  void _token;
  return { ...bezTokena, gost: p.korisnikId === null, stavke, sledeciStatusi: DOZVOLJENI_PRELAZI[p.status] };
}

export type PorudzbinaZaAdmina = NonNullable<Awaited<ReturnType<typeof porudzbinaZaAdmina>>>;

// Menja status. Kod otkazivanja se komadi vraćaju na zalihu, iskorišćen kupon se oslobađa,
// a nagradni kupon iz te porudžbine se gasi, sve u jednoj transakciji.
export async function promeniStatus(id: string, novi: StatusPorudzbine) {
  return db.transaction(async (tx) => {
    // „for update“ zaključava red, pa dva admina ne mogu istovremeno da promene isti status.
    const [p] = await tx
      .select({ status: porudzbina.status })
      .from(porudzbina)
      .where(eq(porudzbina.id, id))
      .for("update")
      .limit(1);
    if (!p) throw new GreskaPorudzbine("NOT_FOUND", "Porudžbina nije pronađena.", 404);
    if (p.status === novi) return { id, status: novi, vracenoNaZalihu: 0 };

    if (!DOZVOLJENI_PRELAZI[p.status].includes(novi)) {
      throw new GreskaPorudzbine(
        "NEDOZVOLJEN_PRELAZ",
        `Porudžbina sa statusom ${p.status} ne može da pređe u ${novi}.`,
        409,
      );
    }

    let vracenoNaZalihu = 0;
    if (novi === "OTKAZANA") {
      const stavke = await tx
        .select({ varijantaId: stavkaPorudzbine.varijantaId, kolicina: stavkaPorudzbine.kolicina })
        .from(stavkaPorudzbine)
        .where(eq(stavkaPorudzbine.porudzbinaId, id));
      for (const s of stavke) {
        await tx
          .update(varijanta)
          .set({ zaliha: sql`${varijanta.zaliha} + ${s.kolicina}` })
          .where(eq(varijanta.id, s.varijantaId));
        vracenoNaZalihu += s.kolicina;
      }

      // Kupon iskorišćen u ovoj porudžbini (zadatak 23) se oslobađa, da kupac može ponovo da ga upotrebi.
      const iskorisceni = await tx
        .delete(iskoriscenjeKupona)
        .where(eq(iskoriscenjeKupona.porudzbinaId, id))
        .returning({ kuponId: iskoriscenjeKupona.kuponId });
      for (const k of iskorisceni) {
        await tx
          .update(kupon)
          .set({ brojKoriscenja: sql`greatest(${kupon.brojKoriscenja} - 1, 0)` })
          .where(eq(kupon.id, k.kuponId));
      }

      // Nagradni kupon koji je kupac dobio za ovu porudžbinu više ne važi, ako ga još nije iskoristio.
      await tx
        .update(kupon)
        .set({ aktivan: false })
        .where(and(eq(kupon.izPorudzbineId, id), eq(kupon.brojKoriscenja, 0)));
    }

    await tx.update(porudzbina).set({ status: novi }).where(eq(porudzbina.id, id));
    return { id, status: novi, vracenoNaZalihu };
  });
}

// Za karticu na početku admin panela.
export async function brojNovihPorudzbina() {
  const [r] = await db.select({ broj: count() }).from(porudzbina).where(eq(porudzbina.status, "NOVA"));
  return r.broj;
}
