import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const velicinaEnum = pgEnum("velicina", [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "2XL",
  // Dodaci: jedna veličina (kapa, ceger, šolja) i veličine čarapa
  "UNI",
  "36-40",
  "41-46",
]);
export const tipVezeEnum = pgEnum("tip_veze", ["UPSELL", "CROSS_SELL"]);

export type BojaProizvoda = { naziv: string; hex: string };

export const kategorija = pgTable("kategorija", {
  id: uuid("id").primaryKey().defaultRandom(),
  naziv: varchar("naziv", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
});

export const proizvod = pgTable(
  "proizvod",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    // Šifra iz kataloga, npr. „TEE 01“
    sifra: varchar("sifra", { length: 20 }).notNull().unique(),
    naziv: varchar("naziv", { length: 150 }).notNull(),
    kratakOpis: varchar("kratak_opis", { length: 300 }).notNull(),
    opis: text("opis").notNull(),
    // Cena u dinarima (RSD), ceo broj
    cena: integer("cena").notNull(),
    kategorijaId: uuid("kategorija_id")
      .notNull()
      .references(() => kategorija.id, { onDelete: "restrict" }),
    kolekcija: varchar("kolekcija", { length: 100 }),
    slike: text("slike").array().notNull().default([]),
    boje: jsonb("boje").$type<BojaProizvoda[]>().notNull().default([]),
    materijal: varchar("materijal", { length: 200 }),
    // Istaknuti proizvodi idu na početnu stranicu
    istaknut: boolean("istaknut").notNull().default(false),
    aktivan: boolean("aktivan").notNull().default(true),
    datumKreiranja: timestamp("datum_kreiranja").notNull().defaultNow(),
  },
  (t) => [
    check("proizvod_cena_pozitivna", sql`${t.cena} > 0`),
    index("proizvod_kategorija_idx").on(t.kategorijaId),
  ],
);

export const varijanta = pgTable(
  "varijanta",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proizvodId: uuid("proizvod_id")
      .notNull()
      .references(() => proizvod.id, { onDelete: "cascade" }),
    velicina: velicinaEnum("velicina").notNull(),
    boja: varchar("boja", { length: 50 }).notNull(),
    zaliha: integer("zaliha").notNull().default(0),
    sku: varchar("sku", { length: 60 }).notNull().unique(),
  },
  (t) => [
    unique("varijanta_proizvod_velicina_boja").on(
      t.proizvodId,
      t.velicina,
      t.boja,
    ),
    check("varijanta_zaliha_nenegativna", sql`${t.zaliha} >= 0`),
  ],
);

// Povezani proizvodi: UPSELL (skuplja alternativa) i CROSS_SELL (dopuna uz proizvod)
export const proizvodVeza = pgTable(
  "proizvod_veza",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proizvodId: uuid("proizvod_id")
      .notNull()
      .references(() => proizvod.id, { onDelete: "cascade" }),
    povezanId: uuid("povezan_id")
      .notNull()
      .references(() => proizvod.id, { onDelete: "cascade" }),
    tip: tipVezeEnum("tip").notNull(),
  },
  (t) => [
    unique("proizvod_veza_jedinstvena").on(t.proizvodId, t.povezanId, t.tip),
    check("proizvod_veza_ne_sa_sobom", sql`${t.proizvodId} <> ${t.povezanId}`),
  ],
);

export const kategorijaRelations = relations(kategorija, ({ many }) => ({
  proizvodi: many(proizvod),
}));

export const proizvodRelations = relations(proizvod, ({ one, many }) => ({
  kategorija: one(kategorija, {
    fields: [proizvod.kategorijaId],
    references: [kategorija.id],
  }),
  varijante: many(varijanta),
  veze: many(proizvodVeza, { relationName: "veze" }),
}));

export const varijantaRelations = relations(varijanta, ({ one }) => ({
  proizvod: one(proizvod, {
    fields: [varijanta.proizvodId],
    references: [proizvod.id],
  }),
}));

export const proizvodVezaRelations = relations(proizvodVeza, ({ one }) => ({
  proizvod: one(proizvod, {
    fields: [proizvodVeza.proizvodId],
    references: [proizvod.id],
    relationName: "veze",
  }),
  povezan: one(proizvod, {
    fields: [proizvodVeza.povezanId],
    references: [proizvod.id],
  }),
}));

export type Kategorija = typeof kategorija.$inferSelect;
export type NovaKategorija = typeof kategorija.$inferInsert;
export type Proizvod = typeof proizvod.$inferSelect;
export type NoviProizvod = typeof proizvod.$inferInsert;
export type Varijanta = typeof varijanta.$inferSelect;
export type NovaVarijanta = typeof varijanta.$inferInsert;
export type ProizvodVeza = typeof proizvodVeza.$inferSelect;
export type NovaProizvodVeza = typeof proizvodVeza.$inferInsert;
export type Velicina = (typeof velicinaEnum.enumValues)[number];
export type TipVeze = (typeof tipVezeEnum.enumValues)[number];
