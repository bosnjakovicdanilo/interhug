CREATE TYPE "public"."status_recenzije" AS ENUM('OBJAVLJENA', 'SKRIVENA');--> statement-breakpoint
CREATE TABLE "recenzija" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proizvod_id" uuid NOT NULL,
	"korisnik_id" uuid NOT NULL,
	"ocena" integer NOT NULL,
	"komentar" text,
	"status" "status_recenzije" DEFAULT 'OBJAVLJENA' NOT NULL,
	"datum_kreiranja" timestamp DEFAULT now() NOT NULL,
	"datum_izmene" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "recenzija_korisnik_proizvod" UNIQUE("korisnik_id","proizvod_id"),
	CONSTRAINT "recenzija_ocena_1_5" CHECK ("recenzija"."ocena" between 1 and 5),
	CONSTRAINT "recenzija_komentar_duzina" CHECK ("recenzija"."komentar" is null or char_length("recenzija"."komentar") <= 1000)
);
--> statement-breakpoint
ALTER TABLE "recenzija" ADD CONSTRAINT "recenzija_proizvod_id_proizvod_id_fk" FOREIGN KEY ("proizvod_id") REFERENCES "public"."proizvod"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recenzija" ADD CONSTRAINT "recenzija_korisnik_id_korisnik_id_fk" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnik"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "recenzija_proizvod_status_idx" ON "recenzija" USING btree ("proizvod_id","status");