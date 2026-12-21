CREATE TYPE "public"."tip_veze" AS ENUM('UPSELL', 'CROSS_SELL');--> statement-breakpoint
CREATE TYPE "public"."velicina" AS ENUM('XS', 'S', 'M', 'L', 'XL', '2XL');--> statement-breakpoint
CREATE TABLE "kategorija" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"naziv" varchar(100) NOT NULL,
	"slug" varchar(120) NOT NULL,
	CONSTRAINT "kategorija_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "proizvod" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(160) NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"kratak_opis" varchar(300) NOT NULL,
	"opis" text NOT NULL,
	"cena" integer NOT NULL,
	"kategorija_id" uuid NOT NULL,
	"kolekcija" varchar(100),
	"slike" text[] DEFAULT '{}' NOT NULL,
	"boje" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"aktivan" boolean DEFAULT true NOT NULL,
	"datum_kreiranja" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "proizvod_slug_unique" UNIQUE("slug"),
	CONSTRAINT "proizvod_cena_pozitivna" CHECK ("proizvod"."cena" > 0)
);
--> statement-breakpoint
CREATE TABLE "proizvod_veza" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proizvod_id" uuid NOT NULL,
	"povezan_id" uuid NOT NULL,
	"tip" "tip_veze" NOT NULL,
	CONSTRAINT "proizvod_veza_jedinstvena" UNIQUE("proizvod_id","povezan_id","tip"),
	CONSTRAINT "proizvod_veza_ne_sa_sobom" CHECK ("proizvod_veza"."proizvod_id" <> "proizvod_veza"."povezan_id")
);
--> statement-breakpoint
CREATE TABLE "varijanta" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proizvod_id" uuid NOT NULL,
	"velicina" "velicina" NOT NULL,
	"boja" varchar(50) NOT NULL,
	"zaliha" integer DEFAULT 0 NOT NULL,
	"sku" varchar(60) NOT NULL,
	CONSTRAINT "varijanta_sku_unique" UNIQUE("sku"),
	CONSTRAINT "varijanta_proizvod_velicina_boja" UNIQUE("proizvod_id","velicina","boja"),
	CONSTRAINT "varijanta_zaliha_nenegativna" CHECK ("varijanta"."zaliha" >= 0)
);
--> statement-breakpoint
ALTER TABLE "proizvod" ADD CONSTRAINT "proizvod_kategorija_id_kategorija_id_fk" FOREIGN KEY ("kategorija_id") REFERENCES "public"."kategorija"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proizvod_veza" ADD CONSTRAINT "proizvod_veza_proizvod_id_proizvod_id_fk" FOREIGN KEY ("proizvod_id") REFERENCES "public"."proizvod"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proizvod_veza" ADD CONSTRAINT "proizvod_veza_povezan_id_proizvod_id_fk" FOREIGN KEY ("povezan_id") REFERENCES "public"."proizvod"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "varijanta" ADD CONSTRAINT "varijanta_proizvod_id_proizvod_id_fk" FOREIGN KEY ("proizvod_id") REFERENCES "public"."proizvod"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "proizvod_kategorija_idx" ON "proizvod" USING btree ("kategorija_id");