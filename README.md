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

### Baza (od zadatka 2)

PostgreSQL se pokreće u Dockeru:

```bash
docker run --name interhug-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=interhug -p 5432:5432 -v interhug_pgdata:/var/lib/postgresql/data -d postgres:17
```

Kasnije pokretanje: `docker start interhug-postgres`. Skripte za migracije i seed se dodaju u zadatku 2.

## Skripte

| Komanda         | Šta radi                         |
| --------------- | -------------------------------- |
| `npm run dev`   | razvojni server                  |
| `npm run build` | produkcijski build               |
| `npm start`     | pokreće build                    |
| `npm run lint`  | ESLint provera                   |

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
    schema/          katalog.ts, korisnici.ts, porudzbine.ts (svako svoj fajl)
    seed.ts          seed podaci
  lib/               api.ts, auth.ts, crm.ts, chatbot.ts
public/
  brand/             logo, favicon, fontovi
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
