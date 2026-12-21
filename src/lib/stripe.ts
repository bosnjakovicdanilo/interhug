// Stripe (test mod) za plaćanje karticom, zadatak 22.
// Ključ se čita iz STRIPE_SECRET_KEY (.env). Bez ključa plaćanje karticom je isključeno.
import Stripe from "stripe";

let klijent: Stripe | null = null;

export function stripeJePodesen() {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function stripe(): Stripe {
  const kljuc = process.env.STRIPE_SECRET_KEY;
  if (!kljuc) throw new Error("STRIPE_SECRET_KEY nije podešen.");
  klijent ??= new Stripe(kljuc);
  return klijent;
}

// RSD je kod Stripe-a dvodecimalna valuta: iznos se šalje u parama (dinari × 100).
export const uPare = (dinari: number) => dinari * 100;
