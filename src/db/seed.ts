// Puni bazu početnim podacima: kategorije, 12 proizvoda sa varijantama i vezama, test nalozi, demo kuponi i recenzije.
// Pokretanje: npm run db:seed. Može da se pokrene više puta: postojeći zapisi se ažuriraju, ništa se ne duplira.
// Dira samo seed podatke (po slug-u, SKU-u i email-u); ostali korisnici i proizvodi ostaju.
import "dotenv/config";
import bcrypt from "bcrypt";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db } from "./index";
import { kategorija, korisnik, kupon, porudzbina, proizvod, proizvodVeza, recenzija, stavkaPorudzbine, varijanta } from "./schema";
import { boje, DEMO_PORUDZBINA, demoRecenzije, kategorije, KOLEKCIJA, kuponi, proizvodi, testNalozi } from "./seed-podaci";

function napraviSku(sifra: string, velicina: string, kodBoje: string) {
  return `${sifra.replace(/\s+/g, "")}-${velicina}-${kodBoje}`.toUpperCase();
}

async function main() {
  await db.transaction(async (tx) => {
    // 1. Kategorije
    const kat = await tx
      .insert(kategorija)
      .values([...kategorije])
      .onConflictDoUpdate({ target: kategorija.slug, set: { naziv: sql`excluded.naziv` } })
      .returning({ id: kategorija.id, slug: kategorija.slug });
    const idKategorije = new Map(kat.map((k) => [k.slug, k.id]));

    // 2. Proizvodi
    const pro = await tx
      .insert(proizvod)
      .values(
        proizvodi.map((p) => ({
          slug: p.slug,
          sifra: p.sifra,
          naziv: p.naziv,
          kratakOpis: p.kratakOpis,
          opis: p.opis,
          cena: p.cena,
          kategorijaId: idKategorije.get(p.kategorija)!,
          kolekcija: KOLEKCIJA,
          slike: [`/images/proizvodi/${p.slug}.jpg`],
          boje: p.boje.map((b) => ({ ...boje[b] })),
          materijal: p.materijal,
          istaknut: p.istaknut,
          aktivan: true,
        })),
      )
      .onConflictDoUpdate({
        target: proizvod.slug,
        set: {
          sifra: sql`excluded.sifra`,
          naziv: sql`excluded.naziv`,
          kratakOpis: sql`excluded.kratak_opis`,
          opis: sql`excluded.opis`,
          cena: sql`excluded.cena`,
          kategorijaId: sql`excluded.kategorija_id`,
          kolekcija: sql`excluded.kolekcija`,
          slike: sql`excluded.slike`,
          boje: sql`excluded.boje`,
          materijal: sql`excluded.materijal`,
          istaknut: sql`excluded.istaknut`,
          aktivan: sql`excluded.aktivan`,
        },
      })
      .returning({ id: proizvod.id, slug: proizvod.slug });
    const idProizvoda = new Map(pro.map((p) => [p.slug, p.id]));
    const seedIds = [...idProizvoda.values()];

    // 3. Varijante: svaka boja × veličina. Zaliha 25, a za XS i 2XL 10.
    const varijante = proizvodi.flatMap((p) =>
      p.boje.flatMap((kod) =>
        p.velicine.map((velicina) => ({
          proizvodId: idProizvoda.get(p.slug)!,
          velicina,
          boja: boje[kod].naziv,
          zaliha: velicina === "XS" || velicina === "2XL" ? 10 : 25,
          sku: napraviSku(p.sifra, velicina, kod),
        })),
      ),
    );
    await tx
      .insert(varijanta)
      .values(varijante)
      .onConflictDoUpdate({
        target: varijanta.sku,
        set: {
          proizvodId: sql`excluded.proizvod_id`,
          velicina: sql`excluded.velicina`,
          boja: sql`excluded.boja`,
          zaliha: sql`excluded.zaliha`,
        },
      });
    // Varijante seed proizvoda koje više nisu u katalogu se brišu.
    await tx.delete(varijanta).where(
      and(
        inArray(varijanta.proizvodId, seedIds),
        notInArray(
          varijanta.sku,
          varijante.map((v) => v.sku),
        ),
      ),
    );

    // 4. Veze (upsell i cross-sell): seed proizvodima se veze postavljaju iznova.
    await tx.delete(proizvodVeza).where(inArray(proizvodVeza.proizvodId, seedIds));
    const veze = proizvodi.flatMap((p) => [
      ...p.upsell.map((s) => ({ proizvodId: idProizvoda.get(p.slug)!, povezanId: idProizvoda.get(s)!, tip: "UPSELL" as const })),
      ...p.crossSell.map((s) => ({ proizvodId: idProizvoda.get(p.slug)!, povezanId: idProizvoda.get(s)!, tip: "CROSS_SELL" as const })),
    ]);
    if (veze.some((v) => !v.povezanId)) throw new Error("Veza pokazuje na proizvod kog nema u katalogu.");
    if (veze.length) await tx.insert(proizvodVeza).values(veze);

    // 5. Test nalozi
    for (const n of testNalozi) {
      const lozinkaHes = await bcrypt.hash(n.lozinka, 10);
      await tx
        .insert(korisnik)
        .values({ ime: n.ime, prezime: n.prezime, email: n.email, lozinkaHes, uloga: n.uloga, aktivan: true })
        .onConflictDoUpdate({
          target: korisnik.email,
          set: { ime: n.ime, prezime: n.prezime, lozinkaHes, uloga: n.uloga, aktivan: true },
        });
    }

    // 6. Demo kuponi (broj korišćenja se ne dira)
    for (const k of kuponi) {
      const podaci = { ...k, vaziDo: k.vaziDo ? new Date(k.vaziDo) : null, aktivan: true };
      await tx
        .insert(kupon)
        .values(podaci)
        .onConflictDoUpdate({ target: kupon.kod, set: { ...podaci, vaziOd: null, korisnikId: null } });
    }

    // 7. Demo recenzije test kupca, uz isporučenu demo porudžbinu (oceniti sme samo kupac koji je poručio)
    const kupac = testNalozi.find((n) => n.uloga === "KUPAC")!;
    const [kupacRed] = await tx.select().from(korisnik).where(eq(korisnik.email, kupac.email));
    const slugovi = demoRecenzije.map((d) => d.slug);
    const demoProizvodi = await tx.select().from(proizvod).where(inArray(proizvod.slug, slugovi));
    const demoVarijante = await tx
      .select()
      .from(varijanta)
      .where(inArray(varijanta.proizvodId, demoProizvodi.map((p) => p.id)))
      .orderBy(varijanta.velicina, varijanta.sku);
    const stavke = demoRecenzije.map((d) => {
      const p = demoProizvodi.find((x) => x.slug === d.slug);
      const v = demoVarijante.find((x) => x.proizvodId === p?.id);
      if (!p || !v) throw new Error(`Demo recenzija za proizvod kog nema: ${d.slug}`);
      return { p, v };
    });
    const medjuzbir = stavke.reduce((z, { p }) => z + p.cena, 0);
    const [demo] = await tx
      .insert(porudzbina)
      .values({
        broj: DEMO_PORUDZBINA,
        korisnikId: kupacRed.id,
        email: kupacRed.email,
        ime: kupacRed.ime,
        prezime: kupacRed.prezime,
        telefon: "0641234567",
        adresa: "Knez Mihailova 1",
        grad: "Beograd",
        postanskiBroj: "11000",
        napomena: "Demo porudžbina iz seed-a (za recenzije).",
        metodPlacanja: "POUZECEM",
        status: "ISPORUCENA",
        medjuzbir,
        popust: 0,
        dostava: 350,
        ukupno: medjuzbir + 350,
      })
      .onConflictDoNothing({ target: porudzbina.broj })
      .returning({ id: porudzbina.id });
    if (demo) {
      await tx.insert(stavkaPorudzbine).values(
        stavke.map(({ p, v }) => ({
          porudzbinaId: demo.id,
          varijantaId: v.id,
          proizvodId: p.id,
          proizvodSlug: p.slug,
          naziv: p.naziv,
          sifra: p.sifra,
          sku: v.sku,
          velicina: v.velicina,
          boja: v.boja,
          slika: p.slike[0] ?? null,
          cenaPoKomadu: p.cena,
          kolicina: 1,
          ukupno: p.cena,
        })),
      );
    }
    for (const [i, d] of demoRecenzije.entries()) {
      const podaci = { ocena: d.ocena, komentar: d.komentar, status: "OBJAVLJENA" as const };
      await tx
        .insert(recenzija)
        .values({ ...podaci, korisnikId: kupacRed.id, proizvodId: stavke[i].p.id })
        .onConflictDoUpdate({ target: [recenzija.korisnikId, recenzija.proizvodId], set: podaci });
    }

    console.log(
      `Seed gotov: ${kat.length} kategorije, ${pro.length} proizvoda, ${varijante.length} varijanti, ${veze.length} veza, ${testNalozi.length} test naloga, ${kuponi.length} kupona, ${demoRecenzije.length} recenzije.`,
    );
  });
}

main()
  .catch((greska) => {
    console.error("Seed nije uspeo:", greska);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
