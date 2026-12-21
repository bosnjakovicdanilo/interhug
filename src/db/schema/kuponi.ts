import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { korisnik } from "./korisnici";
import { porudzbina } from "./porudzbine";

// Kuponi i popusti (zadatak 23). Iznosi su u dinarima (RSD), celi brojevi.

export const tipKuponaEnum = pgEnum("tip_kupona", ["PROCENAT", "IZNOS", "BESPLATNA_DOSTAVA"]);

export const kupon = pgTable(
  "kupon",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Kod se uvek čuva velikim slovima, npr. DOBRODOSLI10.
    kod: varchar("kod", { length: 40 }).notNull().unique(),
    opis: varchar("opis", { length: 200 }),
    tip: tipKuponaEnum("tip").notNull(),
    // PROCENAT: 1–100; IZNOS: dinari; BESPLATNA_DOSTAVA: 0
    vrednost: integer("vrednost").notNull().default(0),
    minIznosPorudzbine: integer("min_iznos_porudzbine").notNull().default(0),
    vaziOd: timestamp("vazi_od"),
    vaziDo: timestamp("vazi_do"),
    // null = neograničeno
    maxKoriscenja: integer("max_koriscenja"),
    brojKoriscenja: integer("broj_koriscenja").notNull().default(0),
    maxPoKorisniku: integer("max_po_korisniku"),
    // Lični kupon (npr. nagrada za lojalnost): može da ga iskoristi samo ovaj korisnik.
    korisnikId: uuid("korisnik_id").references(() => korisnik.id, { onDelete: "cascade" }),
    aktivan: boolean("aktivan").notNull().default(true),
    // Nagradni kupon za lojalnost: porudžbina posle koje je dodeljen.
    izPorudzbineId: uuid("iz_porudzbine_id").references((): AnyPgColumn => porudzbina.id, { onDelete: "set null" }),
    kreiraoId: uuid("kreirao_id").references(() => korisnik.id, { onDelete: "set null" }),
    datumKreiranja: timestamp("datum_kreiranja").notNull().defaultNow(),
  },
  (t) => [
    check("kupon_kod_velika_slova", sql`${t.kod} = upper(${t.kod})`),
    check(
      "kupon_vrednost_ispravna",
      sql`(${t.tip} = 'PROCENAT' and ${t.vrednost} between 1 and 100)
        or (${t.tip} = 'IZNOS' and ${t.vrednost} > 0)
        or (${t.tip} = 'BESPLATNA_DOSTAVA' and ${t.vrednost} = 0)`,
    ),
    check("kupon_min_iznos_nenegativan", sql`${t.minIznosPorudzbine} >= 0`),
    check("kupon_limit_pozitivan", sql`${t.maxKoriscenja} is null or ${t.maxKoriscenja} > 0`),
    check("kupon_limit_po_korisniku_pozitivan", sql`${t.maxPoKorisniku} is null or ${t.maxPoKorisniku} > 0`),
    check(
      "kupon_broj_koriscenja_u_limitu",
      sql`${t.brojKoriscenja} >= 0 and (${t.maxKoriscenja} is null or ${t.brojKoriscenja} <= ${t.maxKoriscenja})`,
    ),
    check("kupon_datumi", sql`${t.vaziOd} is null or ${t.vaziDo} is null or ${t.vaziOd} < ${t.vaziDo}`),
    index("kupon_korisnik_idx").on(t.korisnikId),
    index("kupon_iz_porudzbine_idx").on(t.izPorudzbineId),
  ],
);

// Jedan red po porudžbini u kojoj je kupon iskorišćen (za limit po korisniku i istoriju).
export const iskoriscenjeKupona = pgTable(
  "iskoriscenje_kupona",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kuponId: uuid("kupon_id")
      .notNull()
      .references(() => kupon.id, { onDelete: "cascade" }),
    porudzbinaId: uuid("porudzbina_id")
      .notNull()
      .references(() => porudzbina.id, { onDelete: "cascade" }),
    korisnikId: uuid("korisnik_id").references(() => korisnik.id, { onDelete: "set null" }),
    email: varchar("email", { length: 255 }).notNull(),
    datum: timestamp("datum").notNull().defaultNow(),
  },
  (t) => [
    unique("iskoriscenje_jednom_po_porudzbini").on(t.porudzbinaId),
    index("iskoriscenje_kupon_idx").on(t.kuponId),
    index("iskoriscenje_korisnik_idx").on(t.korisnikId),
  ],
);

export const kuponRelations = relations(kupon, ({ one, many }) => ({
  korisnik: one(korisnik, { fields: [kupon.korisnikId], references: [korisnik.id] }),
  iskoriscenja: many(iskoriscenjeKupona),
}));

export const iskoriscenjeKuponaRelations = relations(iskoriscenjeKupona, ({ one }) => ({
  kupon: one(kupon, { fields: [iskoriscenjeKupona.kuponId], references: [kupon.id] }),
  porudzbina: one(porudzbina, { fields: [iskoriscenjeKupona.porudzbinaId], references: [porudzbina.id] }),
}));

export type Kupon = typeof kupon.$inferSelect;
export type NoviKupon = typeof kupon.$inferInsert;
export type TipKupona = (typeof tipKuponaEnum.enumValues)[number];
