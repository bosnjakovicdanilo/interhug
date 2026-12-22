"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

const KADROVI = [
  { slika: "detalj-bokserice", slug: "box-01-ljubav", opis: "Natpis LJUBAV na boksericama" },
  { slika: "detalj-beskraj", slug: "hde-03-beskraj", opis: "Linijski Interhug znak na duksu Beskraj" },
  { slika: "detalj-bre-volim-te", slug: "cap-01-bre-volim-te", opis: "Vez „bre. volim te!“ na kapi" },
  { slika: "detalj-srce", slug: "sock-01-srce", opis: "Izvezeno srce na čarapi" },
  { slika: "detalj-grli", slug: "tee-03-ljubi-voli-grli-ceni", opis: "Zaokružena reč „grli“ na majici" },
  { slika: "detalj-ljubav", slug: "tee-02-ljubav", opis: "Silueta zagrljaja na majici Ljubav" },
  { slika: "detalj-ti-plus-ja", slug: "mug-01-ti-plus-ja", opis: "Natpis „Ti + ja“ na šolji" },
  { slika: "detalj-zurim-da-volim", slug: "sock-02-zurim-da-volim", opis: "Natpis „žuuuurim da volim“ na čarapi" },
  { slika: "detalj-planeta", slug: "hde-02-planeta", opis: "Interhug znak na duksu Planeta" },
];

// Filmska traka sa krupnim detaljima. Pomera se kako se stranica skroluje, dok je posetilac sam ne povuče.
export function FilmskaTraka() {
  const film = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = film.current;
    if (!el) return;
    const mirno = window.matchMedia("(prefers-reduced-motion: reduce)");
    let kadar = 0;

    function pomeri() {
      kadar = 0;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const visina = window.innerHeight;
      if (top > visina || top + height < 0) return;
      const napredak = mirno.matches ? 0.5 : (visina - top) / (visina + height);
      const prostor = el.scrollWidth - el.clientWidth;
      el.scrollLeft = prostor / 2 + (napredak - 0.5) * Math.min(prostor, window.innerWidth * 0.6);
    }
    const naSkrol = () => {
      kadar ||= requestAnimationFrame(pomeri);
    };
    const prestani = () => {
      window.removeEventListener("scroll", naSkrol);
      window.removeEventListener("resize", naSkrol);
      cancelAnimationFrame(kadar);
    };
    const naTocak = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) prestani();
    };

    pomeri();
    window.addEventListener("scroll", naSkrol, { passive: true });
    window.addEventListener("resize", naSkrol);
    el.addEventListener("pointerdown", prestani);
    el.addEventListener("focusin", prestani);
    el.addEventListener("wheel", naTocak, { passive: true });
    return () => {
      prestani();
      el.removeEventListener("pointerdown", prestani);
      el.removeEventListener("focusin", prestani);
      el.removeEventListener("wheel", naTocak);
    };
  }, []);

  return (
    <div ref={film} className="film">
      <ul className="film-kadrovi">
        {KADROVI.map((k) => (
          <li key={k.slug}>
            <Link href={`/proizvodi/${k.slug}`} className="group block overflow-hidden rounded-[5px]">
              <Image
                src={`/images/pocetna/${k.slika}.jpg`}
                alt={k.opis}
                width={640}
                height={480}
                sizes="(min-width: 900px) 26vw, 230px"
                className="h-[clamp(170px,19vw,290px)] w-auto max-w-none transition duration-500 group-hover:scale-105"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
