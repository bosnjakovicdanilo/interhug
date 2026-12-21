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
| `npm run db:studio`   | Drizzle Studio, pregled baze |

## API kataloga

Svi odgovori su u formatu `{ data, meta? }` ili `{ error: { code, message } }`. Isti upiti su u `src/lib/katalog.ts`, pa serverske stranice mogu da ih pozovu direktno (`pretraziProizvode`, `proizvodPoSlugu`, `sveKategorije`, `dostupniFilteri`), bez HTTP poziva.

| Ruta | Šta vraća |
| ---- | --------- |
| `GET /api/products` | aktivni proizvodi; `meta` ima `page`, `limit`, `total`, `totalPages` i `filteri` (sve veličine, boje i raspon cena za prikaz filtera) |
| `GET /api/products/[slug]` | jedan proizvod sa opisom, materijalom i varijantama (veličina, boja, zaliha, SKU); 404 ako ne postoji |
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
- Font je Satoshi (`public/brand/fonts`), logo i znak su u `public/brand/`. Logo se ne menja.
- UI komponente: `import { Button, Input, Select, Badge, Modal, Drawer, RatingStars } from "@/components/ui"`. `ProductCard` je u `@/components/shop/ProductCard`.
- Pregled svih komponenti: [http://localhost:3000/komponente](http://localhost:3000/komponente).

## Pravila rada

- Pre rada i pre push-a: `git pull --rebase`.
- Šemu baze svako menja u svom fajlu u `src/db/schema/`. Migraciju (`drizzle-kit generate`) pravi jedna osoba u isto vreme, javi timu pre toga. Stare migracije se ne menjaju.
- `.env` se ne commituje. Nove promenljive idu u `.env.example`.
- Ime brenda se uvek piše „Interhug“, sa velikim I.
