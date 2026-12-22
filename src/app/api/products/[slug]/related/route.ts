import { fail, ok } from "@/lib/api";
import { povezaniProizvodi } from "@/lib/povezani";
import { proizvodZaStranicu } from "@/lib/proizvod-server";

// GET /api/products/[slug]/related: { upsell, crossSell }, najviše po dva proizvoda (zadatak 18).
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    if (!(await proizvodZaStranicu(slug))) return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);
    return ok(await povezaniProizvodi([slug]));
  } catch (greska) {
    console.error("Greška pri čitanju povezanih proizvoda:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
