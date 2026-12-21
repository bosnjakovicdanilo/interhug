import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { recenzijeZaAdmin, type FilterRecenzija } from "@/lib/recenzije";

// GET /api/admin/recenzije?filter=sve|objavljene|skrivene (ADMIN i MENADZER)
export async function GET(request: NextRequest) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const filter = (request.nextUrl.searchParams.get("filter") ?? "sve") as FilterRecenzija;
  if (!["sve", "objavljene", "skrivene"].includes(filter)) {
    return fail("VALIDATION_ERROR", "Filter mora biti sve, objavljene ili skrivene.");
  }
  try {
    const lista = await recenzijeZaAdmin(filter);
    return ok(lista, undefined, { total: lista.length });
  } catch (g) {
    console.error("Greška pri čitanju recenzija:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
