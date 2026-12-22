# Lighthouse: pre i posle optimizacije

Zadaci P2 i 37. Tabela za dokumentaciju (D4) pravi se od ovih rezultata.

| Strana | Performanse | Pristupačnost | Dobre prakse | SEO | LCP (ms) | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Početna, mobilni | 99 → 100 | 96 → 100 | 100 → 77 | 100 → 100 | 1441 → 1436 | 0 → 0 |
| Početna, desktop | 100 → 100 | 96 → 100 | 100 → 77 | 100 → 100 | 333 → 351 | 0 → 0 |
| Prodavnica, mobilni | 96 → 95 | 95 → 100 | 100 → 100 | 100 → 100 | 2665 → 2735 | 0 → 0 |
| Prodavnica, desktop | 100 → 100 | 95 → 100 | 100 → 100 | 100 → 100 | 618 → 289 | 0 → 0 |
| Proizvod, mobilni | 90 → 99 | 96 → 100 | 100 → 100 | 91 → 100 | 2042 → 1509 | 0.179 → 0 |
| Proizvod, desktop | 94 → 100 | 96 → 100 | 100 → 100 | 91 → 100 | 454 → 534 | 0.153 → 0 |

- **Pre:** komit cb24381 (sa pretragom, bez SEO i optimizacije). **Posle:** komit 69e1143 (konačan izgled).
- Lighthouse 13.9.1, Chrome bez prozora, produkcijski build (`npm run build`, pa `npm start`), isti računar i ista baza.
- Svaka strana je merena 3 puta, stara i nova verzija naizmenično. U tabeli je medijana.
- Mereno je lokalno. Na pravom serveru brojke mogu da budu drugačije.
- Merene strane: `/`, `/prodavnica`, `/proizvodi/hde-01-voli-me-ne-voli-me`.
- „Dobre prakse“ na početnoj su 77 zbog kolačića koji postavlja ugrađena Instagram objava (zadatak 38). Bez nje su bile 100.
- Ceo izveštaj za svaku stranu je u folderima `pre` i `posle`, a sve brojke u `rezultati.json`.
