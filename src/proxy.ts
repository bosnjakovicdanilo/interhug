import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, verifyAuthToken } from "@/lib/token";
import { dozvoljeneUloge, imaPravo, putanjaBezPrava } from "@/lib/uloge";

// Next 16: bivši middleware.ts se sada zove proxy.ts i radi u Node.js runtime-u.
// Ovo je brza provera iz tokena (potpis + rok). Konačna provera uloge i
// aktivnosti naloga iz baze je u stranicama (zahtevajUlogu) i API rutama (requireRole).
export function proxy(request: NextRequest) {
  const putanja = request.nextUrl.pathname;
  const dozvoljene = dozvoljeneUloge(putanja);
  if (dozvoljene === null) return NextResponse.next();

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const sesija = token ? verifyAuthToken(token) : null;

  if (!sesija) {
    const url = new URL("/prijava", request.url);
    url.searchParams.set("sledeca", putanja + request.nextUrl.search);
    return NextResponse.redirect(url);
  }

  if (!imaPravo(sesija.uloga, dozvoljene)) {
    return NextResponse.redirect(new URL(putanjaBezPrava(sesija.uloga, putanja), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/nalog/:path*", "/admin/:path*"],
};
