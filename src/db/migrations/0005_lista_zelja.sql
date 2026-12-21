CREATE TABLE "stavka_liste_zelja" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"korisnik_id" uuid NOT NULL,
	"proizvod_id" uuid NOT NULL,
	"datum_dodavanja" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "lista_zelja_korisnik_proizvod" UNIQUE("korisnik_id","proizvod_id")
);
--> statement-breakpoint
ALTER TABLE "stavka_liste_zelja" ADD CONSTRAINT "stavka_liste_zelja_korisnik_id_korisnik_id_fk" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnik"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stavka_liste_zelja" ADD CONSTRAINT "stavka_liste_zelja_proizvod_id_proizvod_id_fk" FOREIGN KEY ("proizvod_id") REFERENCES "public"."proizvod"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lista_zelja_proizvod_idx" ON "stavka_liste_zelja" USING btree ("proizvod_id");