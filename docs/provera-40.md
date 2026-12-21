# Provera uloga i kupovine (zadatak 40)

Datum: 21. 12. 2026. Grana: `provera`, od `main` posle PR #20 (upravljanje korisnicima).
Okruženje: lokalno (`npm run dev`, baza iz `npm run db:seed` i `npm run db:seed:porudzbine`), bez Stripe ključa.

Rezultat: **sve proverene rute i tokovi rade kako treba.** Ispravljena je jedna sitnica (lažna greška pri `npm run build`). Ostaje: plaćanje karticom do kraja (treba Stripe test ključ) i stavke drugih članova tima na dnu.

## 1. Pristup stranicama po ulozi

Test nalozi iz seeda: gost (bez prijave), `kupac@interhug.rs`, `menadzer@interhug.rs`, `admin@interhug.rs`.
Oznaka `→ /prijava` znači preusmerenje na prijavu (sa povratkom na traženu stranicu).

| Stranica | Gost | Kupac | Menadžer | Admin |
|---|---|---|---|---|
| `/`, `/prodavnica`, `/prodavnica/[kategorija]`, `/proizvodi/[slug]`, `/kolekcije` | ✓ | ✓ | ✓ | ✓ |
| `/korpa`, `/placanje`, `/lista-zelja`, `/prijava`, `/registracija` | ✓ | ✓ | ✓ | ✓ |
| `/nalog`, `/nalog/porudzbine`, `/nalog/kuponi`, `/nalog/podaci` | → /prijava | ✓ | ✓ | ✓ |
| `/porudzbina/[id]` svoja | 404 bez tokena, ✓ sa tokenom iz potvrde | ✓ | ✓ | ✓ |
| `/porudzbina/[id]` tuđa | 404 | 404 | ✓ | ✓ |
| `/admin`, proizvodi, porudžbine, kuponi, recenzije | → /prijava | → / | ✓ | ✓ |
| `/admin/korisnici` | → /prijava | → / | → /admin | ✓ |
| `/admin/analitika` | → /prijava | → / | → /admin | 404 (zadatak 30 još nije urađen) |
| nepostojeća stranica | 404 | 404 | 404 | 404 |

## 2. Pristup API-ju po ulozi

| API | Gost | Kupac | Menadžer | Admin |
|---|---|---|---|---|
| katalog, kategorije, recenzije proizvoda, `auth/me` (GET) | 200 | 200 | 200 | 200 |
| `orders` (moje), `lista-zelja`, `nalog/kuponi` | 401 | 200 | 200 | 200 |
| `orders/[id]` tuđa | 404 | 404 | 200 | 200 |
| `nalog/podaci`, `nalog/lozinka`, pisanje recenzije | 401 | 400 na prazno telo (ulaz se proverava) | 400 | 400 |
| `admin/products`, `admin/orders`, `admin/kuponi`, `admin/recenzije`, `admin/upload`, `admin/variants` | 401 | 403 | 200/400 | 200/400 |
| `admin/korisnici` (lista, detalj, izmena) | 401 | 403 | 403 | 200/400 |

Zaštite proverene i u zadacima 23–27: kupon se ne može iskoristiti dvaput istim emailom, lažna cena/popust iz zahteva se ignorišu, tuđa lista želja i recenzija nisu dostupne, admin ne može da ukloni sebe ni poslednjeg admina, deaktiviran nalog je odmah odjavljen.

## 3. Ceo tok kupovine

| Korak | Rezultat |
|---|---|
| Gost: proizvod → veličina → korpa (bočna i `/korpa`) | ✓ |
| Kupon u korpi (`student15` se pretvara u `STUDENT15`, 15 %) | ✓ 2.290 → popust 344 RSD |
| Plaćanje kao gost, **uplatnicom** sa kuponom (pregledač) | ✓ potvrda sa podacima za uplatu, broj `IH-2026-…` |
| Gost, **pouzećem** sa `DOBRODOSLI10` (API) | ✓ 12.870 − 1.287 + 350 dostava = 11.933 RSD; zaliha smanjena |
| Isti kupon, isti email, drugi put | ✓ odbijeno (`KUPON_ISKORISCEN`) |
| Gost vidi svoju porudžbinu samo sa tokenom iz potvrde | ✓ bez tokena 404 |
| Kupac, **uplatnicom** sa `ZIMA500` | ✓ 12.870 − 500 + 350 = 12.720 RSD, porudžbina u nalogu, nagradni kupon `HVALA-…` 10 % |
| **Karticom** bez Stripe ključa | ✓ opcija vidljiva ali isključena; API vraća 503 `KARTICA_NIJE_PODESENA` |
| Lažna cena i popust u zahtevu | ✓ ignorisani, server računa sam |
| Više od zalihe | ✓ 409 `NEMA_NA_STANJU` sa stavkama |
| Neispravan telefon, nepostojeći kupon | ✓ 400 |
| Admin: Nova → Plaćena → Poslata → Isporučena | ✓ |
| Otkazivanje vraća zalihu | ✓ |
| Kupac posle isporuke može da oceni proizvod | ✓ |

**Nije provereno do kraja:** plaćanje karticom preko Stripe-a (preusmerenje, povratak, status „Plaćena“). Potreban je Stripe test ključ (`STRIPE_SECRET_KEY=sk_test_…` u `.env`); kad se doda, proći tok sa test karticom `4242 4242 4242 4242`.

## 4. Telefon, konzola i build

- Telefon (375 px): nijedna stranica prodavnice, naloga ni admin panela nema horizontalno skrolovanje.
- Konzola: bez grešaka na svim stranicama prodavnice, naloga i admina, u novom tabu (stare greške iz vremena kad su se grane menjale tokom rada se ne ponavljaju).
- `npm run build`: prolazi. `tsc --noEmit` i `npm run lint`: bez grešaka.

## 5. Ispravljeno u ovoj proveri

- `src/app/api/auth/me/route.ts`: pri `npm run build` ruta je ispisivala lažnu grešku „Greška pri čitanju sesije … During prerendering, `cookies()` rejects …“. Ruta je i dalje radila, ali poruka je zbunjivala. Dodat je `await connection()` pre čitanja kolačića, pa Next zna da ruta zavisi od zahteva i build je čist.

## 6. Ostaje (za tim)

**Tamara**
- Stripe test ključ u `.env`, pa proći plaćanje karticom (gore).
- Broj tekućeg računa za uplatnicu (`src/lib/placanje.ts`, sada `[POPUNITI: broj tekućeg računa]`).

**Nikola**
- `src/app/admin/page.tsx`: piše „Kuponi i analitika stižu uskoro“, a kuponi su gotovi (zadatak 23).
- `/admin/analitika` (zadatak 30) još ne postoji; u meniju je označena kao „uskoro“, što je u redu dok se ne uradi.

**Danilo**
- Nema grešaka u proverenim delovima (proizvod, početna, kolekcije, prodavnica).
