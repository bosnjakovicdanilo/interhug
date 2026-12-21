import { fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { napraviStripeSesiju, porudzbinaZaPrikaz } from "@/lib/porudzbine";
import { stripeJePodesen } from "@/lib/stripe";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// POST /api/orders/[id]/kartica  telo: { token? }  (token samo za gosta)
// Pravi Stripe Checkout sesiju za porudžbinu plaćenu karticom i vraća { url } na koju se ide.
// Radi i za ponovni pokušaj ako prvo plaćanje nije završeno.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Porudžbina nije pronađena.", 404);
  if (!stripeJePodesen()) {
    return fail("KARTICA_NIJE_PODESENA", "Plaćanje karticom trenutno nije podešeno.", 503);
  }

  let token: string | null = null;
  try {
    const telo = (await request.json()) as { token?: unknown } | null;
    if (typeof telo?.token === "string") token = telo.token;
  } catch {
    // telo nije obavezno
  }

  try {
    const korisnik = await getCurrentUser();
    const p = await porudzbinaZaPrikaz(id.toLowerCase(), korisnik, token);
    if (!p) return fail("NOT_FOUND", "Porudžbina nije pronađena.", 404);
    if (p.metodPlacanja !== "KARTICA") {
      return fail("POGRESAN_METOD", "Ova porudžbina se ne plaća karticom.", 409);
    }
    if (p.status !== "NOVA") return fail("VEC_OBRADJENA", "Ova porudžbina je već plaćena ili obrađena.", 409);

    const url = await napraviStripeSesiju(p, new URL(request.url).origin, token);
    return ok({ url });
  } catch (greska) {
    console.error("Greška pri pravljenju Stripe sesije:", greska);
    return fail("SERVER_ERROR", "Plaćanje karticom trenutno nije moguće. Pokušajte ponovo.", 502);
  }
}
