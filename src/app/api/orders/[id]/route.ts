import { fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { porudzbinaZaPrikaz } from "@/lib/porudzbine";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /api/orders/[id]: jedna porudžbina sa stavkama.
// Vidi je vlasnik, ADMIN ili MENADZER, a gost uz ?token=... koji je dobio pri kupovini.
// Svima ostalima 404, da se ne otkriva da porudžbina postoji.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Porudžbina nije pronađena.", 404);
  const token = new URL(request.url).searchParams.get("token");

  try {
    const korisnik = await getCurrentUser();
    const p = await porudzbinaZaPrikaz(id.toLowerCase(), korisnik, token);
    if (!p) return fail("NOT_FOUND", "Porudžbina nije pronađena.", 404);
    return ok(p);
  } catch (greska) {
    console.error("Greška pri čitanju porudžbine:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
