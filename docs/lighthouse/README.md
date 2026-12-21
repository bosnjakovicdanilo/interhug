# Lighthouse: pre i posle optimizacije

Zadaci P2 i 37. Tabela za dokumentaciju (D4) pravi se od ovih rezultata.

| Strana | Performanse | Pristupačnost | Dobre prakse | SEO | LCP (ms) | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Početna, mobilni | 99 → 99 | 96 → 100 | 100 → 100 | 100 → 100 | 1441 → 1210 | 0 → 0 |
| Početna, desktop | 100 → 100 | 96 → 100 | 100 → 100 | 100 → 100 | 332 → 310 | 0 → 0 |
| Prodavnica, mobilni | 96 → 96 | 95 → 100 | 100 → 100 | 100 → 100 | 2674 → 2674 | 0 → 0 |
| Prodavnica, desktop | 100 → 100 | 95 → 100 | 100 → 100 | 100 → 100 | 608 → 557 | 0 → 0 |
| Proizvod, mobilni | 91 → 96 | 96 → 100 | 100 → 100 | 91 → 100 | 2037 → 1286 | 0.179 → 0 |
| Proizvod, desktop | 100 → 100 | 96 → 100 | 100 → 100 | 91 → 100 | 560 → 310 | 0 → 0 |

- **Pre:** komit cb24381 (sa pretragom, bez SEO i optimizacije). **Posle:** komit 291fbe1.
- Lighthouse 13.9.1, Chrome bez prozora, produkcijski build (`npm run build`, pa `npm start`), isti računar i ista baza.
- Svaka strana je merena 5 puta, stara i nova verzija naizmenično. U tabeli je medijana.
- Mereno je lokalno. Na pravom serveru brojke mogu da budu drugačije.
- Merene strane: `/`, `/prodavnica`, `/proizvodi/hde-01-voli-me-ne-voli-me`.
- Ceo izveštaj za svaku stranu je u folderima `pre` i `posle`, a sve brojke u `rezultati.json`.
