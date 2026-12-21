import type { NextRequest } from "next/server";
import type { StatusPorudzbine } from "@/db/schema";
import { fail, ok } from "@/lib/api";
import { brojPoStatusu, listaPorudzbina, STATUSI } from "@/lib/admin-porudzbine";
import { requireRole } from "@/lib/auth";

// GET /api/admin/orders?status=NOVA&q=&page=1 (zadatak 28, ADMIN i MENADZER)
// q traži po broju porudžbine, emailu, imenu i prezimenu ili telefonu.
// Odgovor: { data: [porudžbine], meta: { page, limit, total, totalPages, poStatusu } }
export async function GET(request: NextRequest) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  const sp = request.nextUrl.searchParams;
  const status = sp.get("status")?.toUpperCase() || undefined;
  if (status && !(STATUSI as readonly string[]).includes(status)) {
    return fail("VALIDATION_ERROR", `Status mora biti jedan od: ${STATUSI.join(", ")}.`, 400);
  }
  const page = Number(sp.get("page") ?? 1);
  if (!Number.isInteger(page) || page < 1) return fail("VALIDATION_ERROR", "Parametar „page“ mora biti ceo broj, najmanje 1.", 400);

  try {
    const [lista, poStatusu] = await Promise.all([
      listaPorudzbina({ status: status as StatusPorudzbine | undefined, q: sp.get("q")?.trim().slice(0, 100) || undefined, page }),
      brojPoStatusu(),
    ]);
    return ok(lista.porudzbine, undefined, { ...lista.meta, poStatusu });
  } catch (g) {
    console.error("Greška pri čitanju porudžbina:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
