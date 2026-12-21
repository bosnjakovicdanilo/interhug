// Recenzije kupaca (zadatak 25). Oceniti može samo kupac koji je poručio proizvod.
// Recenzija se objavljuje odmah, a admin ili menadžer može da je sakrije.
import { relations, sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { proizvod } from "./katalog";
import { korisnik } from "./korisnici";

export const statusRecenzijeEnum = pgEnum("status_recenzije", ["OBJAVLJENA", "SKRIVENA"]);

export const recenzija = pgTable(
  "recenzija",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proizvodId: uuid("proizvod_id")
      .notNull()
      .references(() => proizvod.id, { onDelete: "cascade" }),
    korisnikId: uuid("korisnik_id")
      .notNull()
      .references(() => korisnik.id, { onDelete: "cascade" }),
    ocena: integer("ocena").notNull(),
    komentar: text("komentar"), // nije obavezan, najviše 1000 znakova
    status: statusRecenzijeEnum("status").notNull().default("OBJAVLJENA"),
    datumKreiranja: timestamp("datum_kreiranja").notNull().defaultNow(),
    datumIzmene: timestamp("datum_izmene").notNull().defaultNow(),
  },
  (t) => [
    check("recenzija_ocena_1_5", sql`${t.ocena} between 1 and 5`),
    check("recenzija_komentar_duzina", sql`${t.komentar} is null or char_length(${t.komentar}) <= 1000`),
    // Jedan kupac, jedna recenzija po proizvodu (može da je izmeni).
    unique("recenzija_korisnik_proizvod").on(t.korisnikId, t.proizvodId),
    index("recenzija_proizvod_status_idx").on(t.proizvodId, t.status),
  ],
);

export const recenzijaRelations = relations(recenzija, ({ one }) => ({
  proizvod: one(proizvod, { fields: [recenzija.proizvodId], references: [proizvod.id] }),
  korisnik: one(korisnik, { fields: [recenzija.korisnikId], references: [korisnik.id] }),
}));

export type Recenzija = typeof recenzija.$inferSelect;
export type StatusRecenzije = (typeof statusRecenzijeEnum.enumValues)[number];
