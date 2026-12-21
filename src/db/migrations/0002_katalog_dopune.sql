ALTER TYPE "public"."velicina" ADD VALUE 'UNI';--> statement-breakpoint
ALTER TYPE "public"."velicina" ADD VALUE '36-40';--> statement-breakpoint
ALTER TYPE "public"."velicina" ADD VALUE '41-46';--> statement-breakpoint
ALTER TABLE "proizvod" ADD COLUMN "sifra" varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE "proizvod" ADD COLUMN "materijal" varchar(200);--> statement-breakpoint
ALTER TABLE "proizvod" ADD COLUMN "istaknut" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "proizvod" ADD CONSTRAINT "proizvod_sifra_unique" UNIQUE("sifra");