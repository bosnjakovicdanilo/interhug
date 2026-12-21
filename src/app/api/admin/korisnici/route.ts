import { fail, ok } from "@/lib/api";
import { listaKorisnika, ULOGE, type FilterStatusa } from "@/lib/admin-korisnici";
import { requireRole } from "@/lib/auth";
import type { Uloga } from "@/db/schema";

// GET /api/admin/korisnici?q=&uloga=ADMIN|MENADZER|KUPAC&status=aktivni|neaktivni&page=1  (samo ADMIN)
export async function GET(request: Request) {
  const r = await requireRole("ADMIN");
  if (r.odgovor) return r.odgovor;

  const sp = new URL(request.url).searchParams;
  const uloga = sp.get("uloga");
  if (uloga && !ULOGE.includes(uloga as Uloga)) return fail("VALIDATION_ERROR", `Uloga mora biti jedna od: ${ULOGE.join(", ")}.`);
  const status = sp.get("status");
  if (status && status !== "aktivni" && status !== "neaktivni") return fail("VALIDATION_ERROR", "Status mora biti aktivni ili neaktivni.");
  const page = Number.parseInt(sp.get("page") ?? "1", 10);
  try {
    const { korisnici, meta } = await listaKorisnika({
      q: sp.get("q")?.trim().slice(0, 100) || undefined,
      uloga: (uloga as Uloga) || undefined,
      status: (status as FilterStatusa) || undefined,
      page: Number.isFinite(page) && page > 0 ? page : 1,
    });
    return ok(korisnici, undefined, meta);
  } catch (g) {
    console.error("Greška pri čitanju korisnika:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
