CREATE TYPE "public"."metod_placanja" AS ENUM('POUZECEM', 'KARTICA', 'UPLATNICA');--> statement-breakpoint
CREATE TYPE "public"."status_porudzbine" AS ENUM('NOVA', 'PLACENA', 'POSLATA', 'ISPORUCENA', 'OTKAZANA');--> statement-breakpoint
CREATE SEQUENCE "public"."porudzbina_broj_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "porudzbina" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"broj" varchar(20) DEFAULT 'IH-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('porudzbina_broj_seq')::text, 6, '0') NOT NULL,
	"korisnik_id" uuid,
	"token_gosta_hes" varchar(64),
	"email" varchar(255) NOT NULL,
	"ime" varchar(100) NOT NULL,
	"prezime" varchar(100) NOT NULL,
	"telefon" varchar(30) NOT NULL,
	"adresa" varchar(200) NOT NULL,
	"grad" varchar(100) NOT NULL,
	"postanski_broj" varchar(10) NOT NULL,
	"napomena" text,
	"metod_placanja" "metod_placanja" NOT NULL,
	"status" "status_porudzbine" DEFAULT 'NOVA' NOT NULL,
	"medjuzbir" integer NOT NULL,
	"popust" integer DEFAULT 0 NOT NULL,
	"dostava" integer NOT NULL,
	"ukupno" integer NOT NULL,
	"kupon_kod" varchar(40),
	"datum_kreiranja" timestamp DEFAULT now() NOT NULL,
	"datum_azuriranja" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "porudzbina_broj_unique" UNIQUE("broj"),
	CONSTRAINT "porudzbina_ukupno_nenegativno" CHECK ("porudzbina"."ukupno" >= 0),
	CONSTRAINT "porudzbina_iznosi_nenegativni" CHECK ("porudzbina"."medjuzbir" >= 0 and "porudzbina"."popust" >= 0 and "porudzbina"."dostava" >= 0)
);
--> statement-breakpoint
CREATE TABLE "stavka_porudzbine" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"porudzbina_id" uuid NOT NULL,
	"varijanta_id" uuid NOT NULL,
	"proizvod_id" uuid NOT NULL,
	"proizvod_slug" varchar(160) NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"sifra" varchar(20) NOT NULL,
	"sku" varchar(60) NOT NULL,
	"velicina" varchar(10) NOT NULL,
	"boja" varchar(50) NOT NULL,
	"slika" text,
	"cena_po_komadu" integer NOT NULL,
	"kolicina" integer NOT NULL,
	"ukupno" integer NOT NULL,
	CONSTRAINT "stavka_kolicina_pozitivna" CHECK ("stavka_porudzbine"."kolicina" > 0),
	CONSTRAINT "stavka_cena_nenegativna" CHECK ("stavka_porudzbine"."cena_po_komadu" >= 0 and "stavka_porudzbine"."ukupno" >= 0)
);
--> statement-breakpoint
ALTER TABLE "porudzbina" ADD CONSTRAINT "porudzbina_korisnik_id_korisnik_id_fk" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnik"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stavka_porudzbine" ADD CONSTRAINT "stavka_porudzbine_porudzbina_id_porudzbina_id_fk" FOREIGN KEY ("porudzbina_id") REFERENCES "public"."porudzbina"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stavka_porudzbine" ADD CONSTRAINT "stavka_porudzbine_varijanta_id_varijanta_id_fk" FOREIGN KEY ("varijanta_id") REFERENCES "public"."varijanta"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stavka_porudzbine" ADD CONSTRAINT "stavka_porudzbine_proizvod_id_proizvod_id_fk" FOREIGN KEY ("proizvod_id") REFERENCES "public"."proizvod"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "porudzbina_korisnik_idx" ON "porudzbina" USING btree ("korisnik_id");--> statement-breakpoint
CREATE INDEX "porudzbina_status_idx" ON "porudzbina" USING btree ("status");--> statement-breakpoint
CREATE INDEX "porudzbina_datum_idx" ON "porudzbina" USING btree ("datum_kreiranja");--> statement-breakpoint
CREATE INDEX "stavka_porudzbina_idx" ON "stavka_porudzbine" USING btree ("porudzbina_id");--> statement-breakpoint
CREATE INDEX "stavka_proizvod_idx" ON "stavka_porudzbine" USING btree ("proizvod_id");