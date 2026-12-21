CREATE TYPE "public"."uloga" AS ENUM('ADMIN', 'MENADZER', 'KUPAC');--> statement-breakpoint
CREATE TABLE "korisnik" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ime" varchar(100) NOT NULL,
	"prezime" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"lozinka_hes" varchar(255) NOT NULL,
	"uloga" "uloga" DEFAULT 'KUPAC' NOT NULL,
	"aktivan" boolean DEFAULT true NOT NULL,
	"datum_kreiranja" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "korisnik_email_unique" UNIQUE("email")
);
