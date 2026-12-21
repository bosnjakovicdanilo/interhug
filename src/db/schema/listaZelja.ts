// Lista želja (zadatak 24): proizvodi koje je prijavljen kupac sačuvao za kasnije.
import { relations } from "drizzle-orm";
import { index, pgTable, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { proizvod } from "./katalog";
import { korisnik } from "./korisnici";

export const stavkaListeZelja = pgTable(
  "stavka_liste_zelja",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    korisnikId: uuid("korisnik_id")
      .notNull()
      .references(() => korisnik.id, { onDelete: "cascade" }),
    proizvodId: uuid("proizvod_id")
      .notNull()
      .references(() => proizvod.id, { onDelete: "cascade" }),
    datumDodavanja: timestamp("datum_dodavanja").notNull().defaultNow(),
  },
  (t) => [
    // Isti proizvod samo jednom na listi jednog kupca.
    unique("lista_zelja_korisnik_proizvod").on(t.korisnikId, t.proizvodId),
    index("lista_zelja_proizvod_idx").on(t.proizvodId),
  ],
);

export const stavkaListeZeljaRelations = relations(stavkaListeZelja, ({ one }) => ({
  korisnik: one(korisnik, { fields: [stavkaListeZelja.korisnikId], references: [korisnik.id] }),
  proizvod: one(proizvod, { fields: [stavkaListeZelja.proizvodId], references: [proizvod.id] }),
}));

export type StavkaListeZelja = typeof stavkaListeZelja.$inferSelect;
