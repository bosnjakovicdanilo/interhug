import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { proizvod, varijanta } from "./katalog";
import { korisnik } from "./korisnici";
import { kupon } from "./kuponi";

// Porudžbine (zadatak 21). Sve cene su u dinarima (RSD), celi brojevi.

export const statusPorudzbineEnum = pgEnum("status_porudzbine", [
  "NOVA",
  "PLACENA",
  "POSLATA",
  "ISPORUCENA",
  "OTKAZANA",
]);

export const metodPlacanjaEnum = pgEnum("metod_placanja", ["POUZECEM", "KARTICA", "UPLATNICA"]);

// Redni broj za čitljiv broj porudžbine: IH-2026-000001
export const brojPorudzbineSeq = pgSequence("porudzbina_broj_seq", { startWith: 1 });

export const porudzbina = pgTable(
  "porudzbina",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    broj: varchar("broj", { length: 20 })
      .notNull()
      .unique()
      .default(sql`'IH-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('porudzbina_broj_seq')::text, 6, '0')`),
    // Gost nema nalog; ako se nalog obriše, porudžbina ostaje.
    korisnikId: uuid("korisnik_id").references(() => korisnik.id, { onDelete: "set null" }),
    // Tajni token kojim gost otvara potvrdu svoje porudžbine (u bazi se čuva samo njegov SHA-256 heš).
    tokenGostaHes: varchar("token_gosta_hes", { length: 64 }),
    email: varchar("email", { length: 255 }).notNull(),
    ime: varchar("ime", { length: 100 }).notNull(),
    prezime: varchar("prezime", { length: 100 }).notNull(),
    telefon: varchar("telefon", { length: 30 }).notNull(),
    adresa: varchar("adresa", { length: 200 }).notNull(),
    grad: varchar("grad", { length: 100 }).notNull(),
    postanskiBroj: varchar("postanski_broj", { length: 10 }).notNull(),
    napomena: text("napomena"),
    metodPlacanja: metodPlacanjaEnum("metod_placanja").notNull(),
    status: statusPorudzbineEnum("status").notNull().default("NOVA"),
    medjuzbir: integer("medjuzbir").notNull(),
    popust: integer("popust").notNull().default(0),
    dostava: integer("dostava").notNull(),
    ukupno: integer("ukupno").notNull(),
    // Kupon (zadatak 23): kod se čuva i kao tekst, da ostane zapisan i ako se kupon obriše.
    kuponId: uuid("kupon_id").references((): AnyPgColumn => kupon.id, { onDelete: "set null" }),
    kuponKod: varchar("kupon_kod", { length: 40 }),
    datumKreiranja: timestamp("datum_kreiranja").notNull().defaultNow(),
    datumAzuriranja: timestamp("datum_azuriranja")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("porudzbina_ukupno_nenegativno", sql`${t.ukupno} >= 0`),
    check("porudzbina_iznosi_nenegativni", sql`${t.medjuzbir} >= 0 and ${t.popust} >= 0 and ${t.dostava} >= 0`),
    index("porudzbina_korisnik_idx").on(t.korisnikId),
    index("porudzbina_status_idx").on(t.status),
    index("porudzbina_datum_idx").on(t.datumKreiranja),
  ],
);

// Stavka čuva kopiju (snapshot) podataka o proizvodu u trenutku kupovine,
// da se stara porudžbina ne menja kad se promeni cena ili naziv.
export const stavkaPorudzbine = pgTable(
  "stavka_porudzbine",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    porudzbinaId: uuid("porudzbina_id")
      .notNull()
      .references(() => porudzbina.id, { onDelete: "cascade" }),
    // restrict: varijanta koja je prodata ne može da se obriše (admin je može deaktivirati preko proizvoda)
    varijantaId: uuid("varijanta_id")
      .notNull()
      .references(() => varijanta.id, { onDelete: "restrict" }),
    proizvodId: uuid("proizvod_id")
      .notNull()
      .references(() => proizvod.id, { onDelete: "restrict" }),
    proizvodSlug: varchar("proizvod_slug", { length: 160 }).notNull(),
    naziv: varchar("naziv", { length: 150 }).notNull(),
    sifra: varchar("sifra", { length: 20 }).notNull(),
    sku: varchar("sku", { length: 60 }).notNull(),
    velicina: varchar("velicina", { length: 10 }).notNull(),
    boja: varchar("boja", { length: 50 }).notNull(),
    slika: text("slika"),
    cenaPoKomadu: integer("cena_po_komadu").notNull(),
    kolicina: integer("kolicina").notNull(),
    ukupno: integer("ukupno").notNull(),
  },
  (t) => [
    check("stavka_kolicina_pozitivna", sql`${t.kolicina} > 0`),
    check("stavka_cena_nenegativna", sql`${t.cenaPoKomadu} >= 0 and ${t.ukupno} >= 0`),
    index("stavka_porudzbina_idx").on(t.porudzbinaId),
    index("stavka_proizvod_idx").on(t.proizvodId),
  ],
);

export const porudzbinaRelations = relations(porudzbina, ({ one, many }) => ({
  korisnik: one(korisnik, { fields: [porudzbina.korisnikId], references: [korisnik.id] }),
  kupon: one(kupon, { fields: [porudzbina.kuponId], references: [kupon.id] }),
  stavke: many(stavkaPorudzbine),
}));

export const stavkaPorudzbineRelations = relations(stavkaPorudzbine, ({ one }) => ({
  porudzbina: one(porudzbina, { fields: [stavkaPorudzbine.porudzbinaId], references: [porudzbina.id] }),
  varijanta: one(varijanta, { fields: [stavkaPorudzbine.varijantaId], references: [varijanta.id] }),
  proizvod: one(proizvod, { fields: [stavkaPorudzbine.proizvodId], references: [proizvod.id] }),
}));

export type Porudzbina = typeof porudzbina.$inferSelect;
export type NovaPorudzbina = typeof porudzbina.$inferInsert;
export type StavkaPorudzbine = typeof stavkaPorudzbine.$inferSelect;
export type NovaStavkaPorudzbine = typeof stavkaPorudzbine.$inferInsert;
export type StatusPorudzbine = (typeof statusPorudzbineEnum.enumValues)[number];
export type MetodPlacanja = (typeof metodPlacanjaEnum.enumValues)[number];
