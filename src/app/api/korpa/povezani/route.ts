import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { povezaniProizvodi } from "@/lib/povezani";

const NAJVISE_SLUGOVA = 30;

// GET /api/korpa/povezani?slug=a,b: { upsell, crossSell } za sve što je u korpi (zadatak 18).
export async function GET(request: NextRequest) {
  const slugovi = (request.nextUrl.searchParams.get("slug") ?? "")
    .split(",")
    .filter((s) => /^[a-z0-9-]{1,160}$/.test(s))
    .slice(0, NAJVISE_SLUGOVA);

  try {
    return ok(await povezaniProizvodi(slugovi));
  } catch (greska) {
    console.error("Greška pri čitanju povezanih proizvoda:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
