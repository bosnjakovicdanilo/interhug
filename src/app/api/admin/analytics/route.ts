import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { analitika, PERIODI, PODRAZUMEVAN_PERIOD, type Period } from "@/lib/analitika";
import { requireRole } from "@/lib/auth";

// GET /api/admin/analytics?period=7|30|90|sve (zadatak 30, samo ADMIN)
// Odgovor: { data: { kpi, prethodni, dani, meseci, najprodavaniji, poStatusu, poPlacanju } }
export async function GET(request: NextRequest) {
  const r = await requireRole("ADMIN");
  if (r.odgovor) return r.odgovor;

  const period = (request.nextUrl.searchParams.get("period") ?? PODRAZUMEVAN_PERIOD) as Period;
  if (!PERIODI.some((p) => p.vrednost === period)) {
    return fail("VALIDATION_ERROR", `Period mora biti jedan od: ${PERIODI.map((p) => p.vrednost).join(", ")}.`, 400);
  }
  try {
    return ok(await analitika(period));
  } catch (g) {
    console.error("Greška pri računanju analitike:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
