import {
  boolean,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// Uloge korisnika: ADMIN upravlja svime, MENADZER katalogom i porudžbinama, KUPAC kupuje.
export const ulogaEnum = pgEnum("uloga", ["ADMIN", "MENADZER", "KUPAC"]);

export const korisnik = pgTable("korisnik", {
  id: uuid("id").primaryKey().defaultRandom(),
  ime: varchar("ime", { length: 100 }).notNull(),
  prezime: varchar("prezime", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  lozinkaHes: varchar("lozinka_hes", { length: 255 }).notNull(),
  uloga: ulogaEnum("uloga").notNull().default("KUPAC"),
  aktivan: boolean("aktivan").notNull().default(true),
  datumKreiranja: timestamp("datum_kreiranja").notNull().defaultNow(),
});

export type Korisnik = typeof korisnik.$inferSelect;
export type NoviKorisnik = typeof korisnik.$inferInsert;
export type Uloga = (typeof ulogaEnum.enumValues)[number];
