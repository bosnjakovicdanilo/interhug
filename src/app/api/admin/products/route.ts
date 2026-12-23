import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import {
  citajJson,
  listaZaAdmin,
  napraviProizvod,
  odgovorNaGresku,
  type StatusFiltera,
} from "@/lib/admin-katalog";
import { requireRole } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { proveriProizvod } from "@/lib/validacija-katalog";

// Admin katalog (zadatak 20). Sve rute u /api/admin/products su samo za ADMIN i MENADZER.

// GET /api/admin/products?q=&status=svi|aktivni|sakriveni: svi proizvodi, i sakriveni.
export async function GET(request: NextRequest) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  const params = request.nextUrl.searchParams;
  const status = (params.get("status") ?? "svi") as StatusFiltera;
  if (!["svi", "aktivni", "sakriveni"].includes(status)) {
    return fail("VALIDATION_ERROR", "Status mora biti svi, aktivni ili sakriveni.", 400);
  }
  try {
    return ok(await listaZaAdmin({ q: params.get("q")?.trim().slice(0, 100) || undefined, status }));
  } catch (g) {
    return odgovorNaGresku(g, "lista");
  }
}

// POST /api/admin/products: nov proizvod. Varijante se dodaju posle, na stranici proizvoda.
export async function POST(request: Request) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  const provera = proveriProizvod(await citajJson(request));
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  try {
    const rezultat = await napraviProizvod(provera.podaci);
    osveziKatalog();
    return ok(rezultat, { status: 201 });
  } catch (g) {
    return odgovorNaGresku(g, "pravljenje");
  }
}
