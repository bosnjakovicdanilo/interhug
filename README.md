# Interhug

Veb prodavnica brenda Interhug, timski projekat iz predmeta IMDM (Danilo, Tamara, Nikola).

Stack: Next.js (App Router) + TypeScript + Tailwind CSS, PostgreSQL u Dockeru + Drizzle ORM, prijava sa `bcrypt` i JWT (`jsonwebtoken`). Uloge: `ADMIN`, `MENADZER`, `KUPAC`.

## Pokretanje

Potrebno: Node.js 20 ili noviji, npm, Docker.

```bash
git clone https://github.com/bosnjakovicdanilo/interhug.git
cd interhug
npm install
cp .env.example .env      # pa popuni vrednosti
npm run dev
```

Aplikacija je na [http://localhost:3000](http://localhost:3000).

### Baza

PostgreSQL se pokreće u Dockeru, na portu **5433** (5432 često zauzima neka druga baza):

```bash
docker run --name interhug-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=interhug -p 5433:5432 -v interhug_pgdata:/var/lib/postgresql/data -d postgres:17
```

Kasnije pokretanje: `docker start interhug-postgres`. Zatim primeni migracije:

```bash
npm run db:migrate
```

Početni podaci (3 kategorije, 12 proizvoda kolekcije Zima 2026/27 sa varijantama i povezanim proizvodima, test nalozi):

```bash
npm run db:seed
```

Seed može da se pokrene više puta, ništa se ne duplira. Slike proizvoda su u `public/images/proizvodi/`.

Demo porudžbine za analitiku (posle `db:seed`):

```bash
npm run db:seed:porudzbine
```

Pravi 42 porudžbine iz poslednjih 90 dana (broj počinje sa `IH-SEED-`): 10 demo kupaca sa nalogom (npr. `jovana.markovic@primer.rs`, lozinka `Kupac123!`) i gosti, svi statusi, sva tri načina plaćanja i demo kuponi, uz skok prodaje na dan kampanje. Svima u timu pravi iste porudžbine; samo se datumi računaju od dana pokretanja. Pri ponovnom pokretanju briše svoje stare porudžbine i pravi ih iznova, a zalihe ne dira.

### Test nalozi

Samo za razvoj i odbranu projekta, prave se sa `npm run db:seed`:

| Uloga    | Email                  | Lozinka        |
| -------- | ---------------------- | -------------- |
| Admin    | `admin@interhug.rs`    | `Admin123!`    |
| Menadžer | `menadzer@interhug.rs` | `Menadzer123!` |
| Kupac    | `kupac@interhug.rs`    | `Kupac123!`    |

## Skripte

| Komanda         | Šta radi                         |
| --------------- | -------------------------------- |
| `npm run dev`   | razvojni server                  |
| `npm run build` | produkcijski build               |
| `npm start`     | pokreće build                    |
| `npm run lint`  | ESLint provera                   |
| `npm run db:generate` | pravi novu migraciju iz šeme (`src/db/migrations`) |
| `npm run db:migrate`  | primenjuje migracije na bazu |
| `npm run db:seed`     | puni bazu (`src/db/seed.ts`) |
| `npm run db:seed:porudzbine` | demo porudžbine za analitiku (`src/db/seed-porudzbine.ts`) |
| `npm run mailerlite:podesi` | pravi grupe, polja i nacrte newslettera u MailerLite-u (`src/crm/podesi-mailerlite.ts`) |
| `npm run newsletter:pregled` | pravi HTML newslettera u `docs/newsletter` |
| `npm run db:studio`   | Drizzle Studio, pregled baze |

## API kataloga

Svi odgovori su u formatu `{ data, meta? }` ili `{ error: { code, message } }`. Isti upiti su u `src/lib/katalog.ts`, pa serverske stranice mogu da ih pozovu direktno (`pretraziProizvode`, `proizvodPoSlugu`, `sveKategorije`, `dostupniFilteri`), bez HTTP poziva.

| Ruta | Šta vraća |
| ---- | --------- |
| `GET /api/products` | aktivni proizvodi; `meta` ima `page`, `limit`, `total`, `totalPages` i `filteri` (sve veličine, boje i raspon cena za prikaz filtera) |
| `GET /api/products/[slug]` | jedan proizvod sa opisom, materijalom i varijantama (veličina, boja, zaliha, SKU); 404 ako ne postoji |
| `GET /api/products/[slug]/related` | povezani proizvodi: `{ upsell, crossSell }`, po dva |
| `GET /api/categories` | kategorije sa brojem aktivnih proizvoda |

Parametri za `/api/products` (svi opcioni, više vrednosti ide zarezom ili ponavljanjem: `?velicina=M,L`):

| Parametar | Primer | Napomena |
| --------- | ------ | -------- |
| `q` | `?q=ljubav majica` | traži u nazivu, opisima, kolekciji, šifri i kategoriji; svaka reč mora da se nađe; kvačice nisu bitne (`bez` nalazi „Bež“) |
| `kategorija` | `?kategorija=majice,duksevi` | slug kategorije |
| `velicina` | `?velicina=M,L` | `XS`, `S`, `M`, `L`, `XL`, `2XL`, `UNI`, `36-40`, `41-46` |
| `boja` | `?boja=Crna` | naziv boje; sa `velicina` važi za istu varijantu |
| `cenaOd`, `cenaDo` | `?cenaOd=2000&cenaDo=4000` | RSD |
| `kolekcija` | `?kolekcija=Zima 2026/27` | |
| `istaknut` | `?istaknut=true` | za početnu stranu |
| `naStanju` | `?naStanju=true` | samo ono što ima na zalihi |
| `sort` | `?sort=cena-rastuce` | `preporuceno` (podrazumevano), `najnovije`, `cena-rastuce`, `cena-opadajuce`, `naziv` |
| `page`, `limit` | `?page=2&limit=24` | podrazumevano 1 i 12, `limit` najviše 48 |

Neispravan parametar vraća 400 sa porukom šta nije u redu.

## Admin panel

Na `/admin` ulaze samo `ADMIN` i `MENADZER` (test nalozi iz tabele gore). Za sada ima:

- **Pregled**: broj proizvoda i varijanti bez zalihe ili pri kraju.
- **Proizvodi** (`/admin/proizvodi`): lista sa pretragom, pravljenje i izmena proizvoda (podaci, boje, slike, aktivan/istaknut), varijante sa zalihama, upsell i cross-sell, brisanje.
- **Analitika** (`/admin/analitika`, samo `ADMIN`): prihod, broj porudžbina, prosečna korpa i prodati komadi (uz poređenje sa prethodnim periodom), prihod po danima i mesecima, najprodavaniji proizvodi, porudžbine po statusu i način plaćanja. Period 7, 30 ili 90 dana ili sve. Otkazane porudžbine se ne računaju u prihod. Grafikoni su `recharts`, a za probne podatke pokreni `npm run db:seed:porudzbine`.
- **Porudžbine** (`/admin/porudzbine`): lista sa filterom po statusu, pretragom i stranama, detalji porudžbine i promena statusa. Otkazivanje vraća komade na zalihu, oslobađa iskorišćen kupon i gasi nagradni kupon dobijen za tu porudžbinu.

Statusi porudžbine idu ovim redom: `NOVA` → `PLACENA` → `POSLATA` → `ISPORUCENA`, a pouzećem može odmah `NOVA` → `POSLATA`. Otkazati (`OTKAZANA`) može samo nova ili plaćena porudžbina. Isporučena i otkazana se više ne menjaju. Pravila su u `DOZVOLJENI_PRELAZI` u `src/lib/admin-porudzbine.ts`.

Meni je u `src/components/admin/meni.ts`. Kad završiš svoju admin stranicu (porudžbine, kuponi, korisnici, analitika), tamo stavi `gotovo: true` i stavka postaje link. `Korisnici` i `Analitika` vidi samo `ADMIN`.

Slike koje admin okači čuvaju se u folderu `uploads/` u korenu projekta (nije u gitu) i prikazuju se preko `/uploads/<ime>`. Slike iz seeda ostaju u `public/images/proizvodi/`.

Admin API (sve traži prijavu kao `ADMIN` ili `MENADZER`, inače 401/403):

| Ruta | Šta radi |
| ---- | -------- |
| `GET /api/admin/products?q=&status=svi\|aktivni\|sakriveni` | svi proizvodi, i sakriveni |
| `POST /api/admin/products` | nov proizvod |
| `GET`, `PUT`, `DELETE /api/admin/products/[id]` | jedan proizvod (sa varijantama i vezama), izmena, brisanje |
| `POST /api/admin/products/[id]/variants` | nova varijanta `{ velicina, boja, zaliha }`, SKU se pravi sam |
| `PATCH`, `DELETE /api/admin/variants/[id]` | izmena zalihe `{ zaliha }`, brisanje |
| `PUT /api/admin/products/[id]/links` | povezani proizvodi `{ upsell: [id], crossSell: [id] }` |
| `GET /api/admin/orders?status=&q=&page=` | porudžbine, 20 po strani; `meta.poStatusu` ima broj po statusu |
| `GET`, `PATCH /api/admin/orders/[id]` | porudžbina sa stavkama, promena statusa `{ status }` |
| `GET /api/admin/analytics?period=7\|30\|90\|sve` | analitika prodaje, samo `ADMIN` |
| `POST /api/admin/upload` | slika (multipart polje `slika`, JPG/PNG/WebP do 5 MB) |

## Porudžbine i plaćanje

- `/placanje`: podaci za dostavu (gost ili prijavljen kupac) i izbor plaćanja: pouzećem, karticom (Stripe, test mod) ili uplatnicom. Dostava je 350 RSD (`src/lib/placanje.ts`).
- `/porudzbina/[id]`: potvrda porudžbine. Vide je vlasnik, admin i menadžer, a gost preko linka sa tajnim `?token=` koji dobije posle kupovine.
- API: `POST /api/orders` (cene i zalihe se proveravaju na serveru), `GET /api/orders` (moje porudžbine), `GET /api/orders/[id]`, `POST /api/orders/[id]/kartica` (Stripe Checkout).

### Plaćanje karticom (Stripe test mod)

1. Napravi besplatan Stripe nalog i uključi **Test mode**.
2. Developers → API keys → kopiraj **Secret key** (`sk_test_...`) u `.env` kao `STRIPE_SECRET_KEY`, pa restartuj `npm run dev`.
3. Na plaćanju koristi test karticu `4242 4242 4242 4242`, bilo koji budući datum i bilo koji CVC.

Bez ključa opcija Kartica je vidljiva, ali isključena. Plaćanje se potvrđuje kad se kupac vrati sa Stripe-a (bez webhooka). Ako kupac odustane, porudžbina ostaje „Primljena“, roba ostaje rezervisana, a na stranici potvrde može ponovo da plati.

## Upravljanje korisnicima (admin)

- `/admin/korisnici` (samo `ADMIN`): pretraga po imenu, prezimenu i emailu, filter po ulozi i statusu, 20 po strani, broj porudžbina (link na porudžbine tog korisnika) i datum registracije.
- Promena uloge (`ADMIN`, `MENADZER`, `KUPAC`) i deaktivacija/aktivacija važe odmah, jer se uloga i status čitaju iz baze na svakom zahtevu. Deaktiviran korisnik ne može da se prijavi, a porudžbine mu ostaju.
- Zaštite: admin ne može sebe da deaktivira ni da sebi oduzme ulogu `ADMIN`, i ne može se ukloniti poslednji aktivan admin (409, i kad dva zahteva stignu istovremeno).
- API (samo `ADMIN`, inače 401/403): `GET /api/admin/korisnici?q=&uloga=&status=aktivni|neaktivni&page=`, `GET` i `PATCH /api/admin/korisnici/[id]` (`{ uloga?, aktivan? }`). Heš lozinke se nikad ne vraća.

## Nalog kupca

- `/nalog`: pregled (poslednja porudžbina, kuponi koji važe, broj porudžbina i proizvoda na listi želja).
- `/nalog/porudzbine`: sve porudžbine sa statusom; detalji su na `/porudzbina/[id]`.
- `/nalog/kuponi`: lični kuponi (nagrade za lojalnost) sa stanjem: važi, iskorišćen, istekao.
- `/nalog/podaci`: izmena imena, prezimena i emaila (za email treba trenutna lozinka), promena lozinke i odjava.
- API (samo prijavljen korisnik): `PATCH /api/nalog/podaci`, `POST /api/nalog/lozinka` (`{ staraLozinka, novaLozinka, potvrdaLozinke }`), `GET /api/nalog/kuponi`. Porudžbine: `GET /api/orders`.

## Recenzije

- Ocenu (1 do 5 zvezdica, komentar nije obavezan) može da ostavi samo prijavljen kupac koji je poručio proizvod (porudžbina koja nije otkazana). Jedna recenzija po proizvodu, koju kupac može da izmeni ili obriše.
- Recenzija se objavljuje odmah. Admin i menadžer na `/admin/recenzije` mogu da je sakriju i ponovo objave.
- Prosečna ocena se vidi na kartici proizvoda i na stranici proizvoda, a recenzije su na dnu stranice proizvoda (`src/components/recenzije/SekcijaRecenzija.tsx`).
- Seed za test kupca pravi isporučenu demo porudžbinu `IH-DEMO-000001` i 3 demo recenzije.
- API: `GET`/`POST /api/proizvodi/[slug]/recenzije`, `PATCH`/`DELETE /api/recenzije/[id]` (samo svoja), `GET /api/admin/recenzije`, `PATCH /api/admin/recenzije/[id]` sa `{ status: "OBJAVLJENA" | "SKRIVENA" }`.

## Proizvod kao prozor

- Klik na proizvod ga otvara preko stranice na kojoj je kupac bio (`app/(shop)/@prozor/(.)proizvodi`). Strelice, tastatura i prevlačenje prstom listaju proizvode istim redom i sa istim filterima kao lista ispod (`components/proizvod/ListanjeProizvoda.tsx`).
- `/proizvodi/[slug]` otvoren direktno (deljenje, pretraživač, osvežavanje) je i dalje cela stranica.

## Keš kataloga

- `src/lib/kes-kataloga.ts`: proizvodi, filteri i ocene se keširaju, pa se prodavnica i kolekcije pripreme pre klika. Svaka API ruta koja menja katalog, zalihe ili recenzije zove `osveziKatalog()`. Posle `npm run db:seed` izmene se vide najkasnije za minut.

## Lista želja

- Srce na kartici proizvoda čuva proizvod na listi želja. Lista je u bazi i vezana za nalog, pa je ista na svakom uređaju.
- Srce vide samo prijavljeni (klasa `samo-prijavljeni`, oznaka na `<html>` iz `src/lib/oznaka-prijave.ts`). Ako prijava istekne, klik na srce vodi na prijavu, a proizvod se posle nje doda na listu.
- `/nalog/sacuvano` (deo naloga, stari `/lista-zelja` vodi tu): sačuvani proizvodi, izbor veličine i dodavanje u korpu, uklanjanje. Broj proizvoda se vidi na srcu u headeru.
- Na stranici proizvoda: `<DugmeListaZelja slug={proizvod.slug} prikaz="okruglo" />` (iz `src/components/listaZelja/DugmeListaZelja.tsx`). `ProductCard` srce dobija sam, osim ako mu se proslede `wished` i `onToggleWish`.
- API (samo prijavljen korisnik): `GET /api/lista-zelja`, `POST /api/lista-zelja` sa `{ slug }` ili `{ proizvodId }` (ponovni POST ništa ne duplira), `DELETE /api/lista-zelja/[slug ili id]`.

## Kuponi i popusti

- Kupac upisuje kod u korpi ili na plaćanju. Popust se prikazuje odmah, a server ga ponovo proverava i računa pri slanju porudžbine (popust poslat sa klijenta se ne prima).
- Vrste: procenat od cene proizvoda, fiksan iznos u dinarima i besplatna dostava. Uslovi: rok važenja, minimalan iznos, ukupan broj korišćenja i broj korišćenja po kupcu (po nalogu ili email-u).
- Lojalnost: posle svake kupovine prijavljen kupac dobija lični kupon od 10% (jedno korišćenje, važi 60 dana). Vidi ga na stranici potvrde i može da ga iskoristi samo sa svog naloga.
- Admin i menadžer na `/admin/kuponi` prave kupone i uključuju ili isključuju ih.
- Demo kuponi iz seed-a: `DOBRODOSLI10` (10%), `STUDENT15` (15% od 2.000 RSD), `ZIMA500` (500 RSD od 3.000 RSD), `DOSTAVA` (besplatna dostava).
- API: `POST /api/kuponi/provera` (proverava kod za korpu, ništa ne troši), `GET`/`POST /api/admin/kuponi`, `PATCH /api/admin/kuponi/[id]`. Porudžbina prima opcioni `kuponKod`.

## Povezani proizvodi

- „Ide uz ovo“ (cross-sell) i „Probaj i ovo“ (upsell) su na stranici proizvoda i u korpi, po dva proizvoda u svakoj grupi.
- Veze se biraju u admin panelu na stranici proizvoda. Ako ih nema dovoljno, `src/lib/povezani.ts` dopuni spisak iz kataloga: za upsell skuplji proizvod, prvo iz iste kategorije, a za cross-sell proizvod iz druge kategorije. Beskraj je najskuplji, pa se za njega predlaže najbliži po ceni.
- Ono što nije na stanju ili je već u korpi se ne predlaže. API za korpu: `GET /api/korpa/povezani?slug=a,b`.

## Newsletter (MailerLite)

Forma je na početnoj, u delu „Ostani blizu“. Godine određuju grupu: 18 do 24 su Studenti, ostali Mladi zaposleni. Kupac na plaćanju može da štiklira da želi novosti i tada ide u grupu Postojeći kupci. Bez podešenog MailerLite-a forma javi da prijava nije uključena, a porudžbine rade normalno.

Podešavanje, jednom:

1. Napravi besplatan nalog na [mailerlite.com](https://www.mailerlite.com) i potvrdi email adresu pošiljaoca.
2. U `.env` upiši `MAILERLITE_API_KEY` (Integrations, MailerLite API, Generate new token) i `MAILERLITE_POSILJALAC`.
3. Pokreni `npm run mailerlite:podesi` i tri reda koja ispiše prekopiraj u `.env`, pa ponovo pokreni aplikaciju.

Skripta pravi i tri newslettera kao nacrte i ništa ne šalje. Ako nalog ne prima gotov HTML preko API-ja, skripta to javi, pa se nacrt pravi ručno: Campaigns, Create campaign, Custom HTML editor, Code from scratch, pa nalepi kod iz `docs/newsletter`.

Test se šalje iz MailerLite-a: otvori nacrt, Preview and test, Send a test email. Slanje preko API-ja nije uključeno u besplatan paket. Besplatan paket ima do 250 pretplatnika i 2.500 mejlova mesečno.

Tekstovi i izgled su u `src/crm/newsletteri.ts`, a pregled u `docs/newsletter`. Slike se čitaju iz `public/images/newsletter` na grani main.

## Chatbot

Sopstvena implementacija, bez plaćenog API-ja. Dugme je dole desno na svim stranicama prodavnice (`src/app/(shop)/layout.tsx`).

- `src/lib/chatbot.ts`: znanje i logika. 6 osnovnih pitanja i 3 potpitanja, ključne reči za slobodno kucanje, a cena i rok dostave i rok za povraćaj su u objektu `PODACI` na vrhu fajla.
- `src/components/chatbot/Chatbot.tsx`: crveni jezičak na desnoj ivici i prozor razgovora.

## Struktura foldera

```
src/
  app/
    (shop)/          javne stranice prodavnice
    admin/           admin i menadžer
    api/...          REST rute (Route Handlers), uvek JSON
  components/
    ui/              Button, Input, Badge, Modal...
    shop/            ProductCard, Filters, Cart...
  db/
    schema/          katalog.ts, korisnici.ts, porudzbine.ts (svako svoj fajl, svi se izvoze u index.ts)
    migrations/      SQL migracije (drizzle-kit), ne menjaju se ručno
    index.ts         db klijent: import { db } from "@/db"
    seed.ts          seed skripta (npm run db:seed)
    seed-podaci.ts   katalog proizvoda i test nalozi za seed
  lib/               api.ts, auth.ts, crm.ts, chatbot.ts
public/
  brand/             logo, favicon, fontovi
  images/proizvodi/  slike proizvoda (<slug>.jpg)
```

## Brend i komponente

- Boje iz Brand Guidelines su Tailwind klase: `bg-wine`, `text-crimson`, `bg-carbon`, `text-snow`, pozadina `bg-paper`, plus sekundarne (`bg-pacific-cyan`, `bg-sea-green`, `bg-velvet-orchid`, `bg-old-rose`, `bg-tangerine`...). Sve je u `src/app/globals.css`.
- Font je Satoshi (`public/brand/fonts`), logo i znak su u `public/brand/`. Logo se ne menja. Caveat Brush (`font-rukopis`) je samo za natpise na polaroidima.
- `SlikaProizvoda` drži komad na sredini kartice pomoću mera iz `src/lib/okviri-slika.ts`. Kad se fotografija proizvoda zameni ili doda nova u `public/images/proizvodi`, tu se dopišu njene mere. Slike okačene iz admin panela rade i bez toga.
- Slike za početnu (zagrljaj, polaroidi, kadrovi filmske trake) su u `public/images/pocetna`.
- UI komponente: `import { Button, Input, Select, Badge, Modal, Drawer, RatingStars } from "@/components/ui"`. `ProductCard` je u `@/components/shop/ProductCard`.
- Pregled svih komponenti: [http://localhost:3000/komponente](http://localhost:3000/komponente).

## Pravila rada

- Pre rada i pre push-a: `git pull --rebase`.
- Šemu baze svako menja u svom fajlu u `src/db/schema/`. Migraciju (`drizzle-kit generate`) pravi jedna osoba u isto vreme, javi timu pre toga. Stare migracije se ne menjaju.
- `.env` se ne commituje. Nove promenljive idu u `.env.example`.
- Ime brenda se uvek piše „Interhug“, sa velikim I.
