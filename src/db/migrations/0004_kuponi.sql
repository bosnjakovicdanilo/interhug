CREATE TYPE "public"."tip_kupona" AS ENUM('PROCENAT', 'IZNOS', 'BESPLATNA_DOSTAVA');--> statement-breakpoint
CREATE TABLE "iskoriscenje_kupona" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kupon_id" uuid NOT NULL,
	"porudzbina_id" uuid NOT NULL,
	"korisnik_id" uuid,
	"email" varchar(255) NOT NULL,
	"datum" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "iskoriscenje_jednom_po_porudzbini" UNIQUE("porudzbina_id")
);
--> statement-breakpoint
CREATE TABLE "kupon" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kod" varchar(40) NOT NULL,
	"opis" varchar(200),
	"tip" "tip_kupona" NOT NULL,
	"vrednost" integer DEFAULT 0 NOT NULL,
	"min_iznos_porudzbine" integer DEFAULT 0 NOT NULL,
	"vazi_od" timestamp,
	"vazi_do" timestamp,
	"max_koriscenja" integer,
	"broj_koriscenja" integer DEFAULT 0 NOT NULL,
	"max_po_korisniku" integer,
	"korisnik_id" uuid,
	"aktivan" boolean DEFAULT true NOT NULL,
	"iz_porudzbine_id" uuid,
	"kreirao_id" uuid,
	"datum_kreiranja" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "kupon_kod_unique" UNIQUE("kod"),
	CONSTRAINT "kupon_kod_velika_slova" CHECK ("kupon"."kod" = upper("kupon"."kod")),
	CONSTRAINT "kupon_vrednost_ispravna" CHECK (("kupon"."tip" = 'PROCENAT' and "kupon"."vrednost" between 1 and 100)
        or ("kupon"."tip" = 'IZNOS' and "kupon"."vrednost" > 0)
        or ("kupon"."tip" = 'BESPLATNA_DOSTAVA' and "kupon"."vrednost" = 0)),
	CONSTRAINT "kupon_min_iznos_nenegativan" CHECK ("kupon"."min_iznos_porudzbine" >= 0),
	CONSTRAINT "kupon_limit_pozitivan" CHECK ("kupon"."max_koriscenja" is null or "kupon"."max_koriscenja" > 0),
	CONSTRAINT "kupon_limit_po_korisniku_pozitivan" CHECK ("kupon"."max_po_korisniku" is null or "kupon"."max_po_korisniku" > 0),
	CONSTRAINT "kupon_broj_koriscenja_u_limitu" CHECK ("kupon"."broj_koriscenja" >= 0 and ("kupon"."max_koriscenja" is null or "kupon"."broj_koriscenja" <= "kupon"."max_koriscenja")),
	CONSTRAINT "kupon_datumi" CHECK ("kupon"."vazi_od" is null or "kupon"."vazi_do" is null or "kupon"."vazi_od" < "kupon"."vazi_do")
);
--> statement-breakpoint
ALTER TABLE "porudzbina" ADD COLUMN "kupon_id" uuid;--> statement-breakpoint
ALTER TABLE "iskoriscenje_kupona" ADD CONSTRAINT "iskoriscenje_kupona_kupon_id_kupon_id_fk" FOREIGN KEY ("kupon_id") REFERENCES "public"."kupon"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "iskoriscenje_kupona" ADD CONSTRAINT "iskoriscenje_kupona_porudzbina_id_porudzbina_id_fk" FOREIGN KEY ("porudzbina_id") REFERENCES "public"."porudzbina"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "iskoriscenje_kupona" ADD CONSTRAINT "iskoriscenje_kupona_korisnik_id_korisnik_id_fk" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnik"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kupon" ADD CONSTRAINT "kupon_korisnik_id_korisnik_id_fk" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnik"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kupon" ADD CONSTRAINT "kupon_iz_porudzbine_id_porudzbina_id_fk" FOREIGN KEY ("iz_porudzbine_id") REFERENCES "public"."porudzbina"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kupon" ADD CONSTRAINT "kupon_kreirao_id_korisnik_id_fk" FOREIGN KEY ("kreirao_id") REFERENCES "public"."korisnik"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "iskoriscenje_kupon_idx" ON "iskoriscenje_kupona" USING btree ("kupon_id");--> statement-breakpoint
CREATE INDEX "iskoriscenje_korisnik_idx" ON "iskoriscenje_kupona" USING btree ("korisnik_id");--> statement-breakpoint
CREATE INDEX "kupon_korisnik_idx" ON "kupon" USING btree ("korisnik_id");--> statement-breakpoint
CREATE INDEX "kupon_iz_porudzbine_idx" ON "kupon" USING btree ("iz_porudzbine_id");--> statement-breakpoint
ALTER TABLE "porudzbina" ADD CONSTRAINT "porudzbina_kupon_id_kupon_id_fk" FOREIGN KEY ("kupon_id") REFERENCES "public"."kupon"("id") ON DELETE set null ON UPDATE no action;