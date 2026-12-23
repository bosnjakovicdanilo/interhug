"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { RiArrowLeftLine, RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Skrol } from "@/components/ui/Skrol";
import { useZatvaranje } from "@/components/ui/useZatvaranje";
import { jeProizvod, UProzoru, useListanje, useSusedi } from "./ListanjeProizvoda";

const NAJKRACI_POTEZ = 60; // piksela prstom levo ili desno

const strelica =
  "place-items-center rounded-full border-[1.5px] border-carbon/20 bg-list transition hover:border-wine hover:text-wine";

function nazadNa(ispod: string | null) {
  if (ispod?.startsWith("/kolekcije")) return "Nazad na kolekciju";
  if (ispod?.startsWith("/pretraga")) return "Nazad na pretragu";
  if (ispod?.startsWith("/nalog")) return "Nazad na nalog";
  if (ispod === "/" || ispod?.startsWith("/?")) return "Nazad na početnu";
  return "Nazad na prodavnicu";
}

// Proizvod preko stranice na kojoj je posetilac bio: strelice, tastatura ili prevlačenje prstom listaju ponudu.
function Prozor({ putanja, children }: { putanja: string; children: ReactNode }) {
  const router = useRouter();
  const { ispod } = useListanje();
  const susedi = useSusedi(putanja.split("/")[2]);
  const prozor = useRef<HTMLDivElement>(null);
  const dodir = useRef<{ x: number; y: number } | null>(null);
  const [smer, setSmer] = useState<"napred" | "nazad">("napred");
  const koraka = useRef(0); // dužina istorije kad se prozor otvorio

  useEffect(() => {
    koraka.current = window.history.length;
  }, []);

  function zatvori() {
    // Ako je prozor otvoren sa neke stranice, vraća se tačno na nju, na isto mesto. Inače ide u prodavnicu.
    if (!ispod) router.push("/prodavnica");
    else if (window.history.length === koraka.current) router.back();
    else router.push(ispod);
  }
  useZatvaranje(true, zatvori);

  function listaj(gde: "napred" | "nazad") {
    if (!susedi) return;
    setSmer(gde);
    router.replace(`/proizvodi/${(gde === "napred" ? susedi.sledeci : susedi.prethodni).slug}`, { scroll: false });
  }

  const naTaster = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    // Strelice u poljima i drugim prozorima (tabela veličina, korpa) rade svoj posao
    if ((e.target as Element).closest?.("input, textarea, select, [role=radiogroup]")) return;
    if (document.querySelector("[role=dialog][aria-modal=true]:not([inert] *):not([data-prozor])")) return;
    listaj(e.key === "ArrowRight" ? "napred" : "nazad");
  });
  useEffect(() => {
    const slusaj = (e: KeyboardEvent) => naTaster(e);
    window.addEventListener("keydown", slusaj);
    return () => window.removeEventListener("keydown", slusaj);
  }, []);

  // Nov proizvod počinje od vrha
  useEffect(() => {
    prozor.current?.scrollTo({ top: 0, behavior: "instant" });
    prozor.current?.focus({ preventScroll: true });
  }, [putanja]);

  function naKrajDodira(e: TouchEvent) {
    const pocetak = dodir.current;
    dodir.current = null;
    if (!pocetak) return;
    const x = e.changedTouches[0].clientX - pocetak.x;
    const y = e.changedTouches[0].clientY - pocetak.y;
    if (Math.abs(x) > NAJKRACI_POTEZ && Math.abs(x) > 2 * Math.abs(y)) listaj(x < 0 ? "napred" : "nazad");
  }

  const strelice = susedi && [
    { gde: "nazad" as const, proizvod: susedi.prethodni, Ikonica: RiArrowLeftSLine, opis: "Prethodni" },
    { gde: "napred" as const, proizvod: susedi.sledeci, Ikonica: RiArrowRightSLine, opis: "Sledeći" },
  ];
  const strelicaLink = ({ gde, proizvod, Ikonica, opis }: NonNullable<typeof strelice>[number], className: string) => (
    <Link
      key={gde}
      href={`/proizvodi/${proizvod.slug}`}
      replace
      scroll={false}
      prefetch
      onClick={() => setSmer(gde)}
      aria-label={`${opis} proizvod: ${proizvod.naziv}`}
      title={proizvod.naziv}
      className={`${strelica} ${className}`}
    >
      <Ikonica className="size-7" />
    </Link>
  );

  return (
    <div className="fixed inset-0 z-[42]">
      <div aria-hidden onClick={zatvori} className="absolute inset-0 bg-carbon/55" />

      {/* Velike strelice sa strane, kad pored prozora ima mesta */}
      {strelice?.map((s) =>
        strelicaLink(s, `absolute top-1/2 z-10 hidden size-14 md:grid ${s.gde === "nazad" ? "left-3 xl:left-5" : "right-3 xl:right-5"}`),
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Proizvod"
        data-prozor
        className="prozor-ulaz absolute inset-x-0 bottom-0 top-[var(--visina-headera)] mx-auto flex max-w-[1040px] flex-col overflow-hidden rounded-t-[22px] bg-paper shadow-2xl shadow-carbon/50 md:inset-x-20 lg:bottom-4 lg:top-[calc(var(--visina-headera)+16px)] lg:my-auto lg:h-[min(100dvh-var(--visina-headera)-32px,620px)] lg:rounded-[22px]"
      >
        <div className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-carbon/10 px-4 sm:px-6">
          <button type="button" onClick={zatvori} className="flex min-h-11 items-center gap-2 whitespace-nowrap text-sm font-black uppercase tracking-wide text-wine hover:text-crimson">
            <RiArrowLeftLine className="size-5" />
            {nazadNa(ispod)}
          </button>
          {susedi && (
            <div className="flex items-center gap-2.5">
              <span className="whitespace-nowrap text-sm font-bold text-carbon/70 max-[379px]:hidden">
                {susedi.redni} / {susedi.ukupno}
              </span>
              {strelice?.map((s) => strelicaLink(s, "grid size-10 md:hidden"))}
            </div>
          )}
        </div>

        {/* Na telefonu se skroluje ceo sadržaj, a na većem ekranu samo desna strana (SadrzajProzora) */}
        <div
          ref={prozor}
          tabIndex={-1}
          onTouchStart={(e) => {
            const slobodno = e.touches.length === 1 && !(e.target as Element).closest("input, textarea, select, [data-bez-listanja]");
            dodir.current = slobodno ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
          }}
          onTouchEnd={naKrajDodira}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain outline-none lg:overflow-hidden pointer-fine:[scrollbar-width:none]"
        >
          <div key={putanja} className={`lg:h-full ${smer === "napred" ? "list-napred" : "list-nazad"}`}>
            {children}
          </div>
        </div>
        <Skrol okvir={prozor} />
      </div>
    </div>
  );
}

function AkoJeProizvod({ children }: { children: ReactNode }) {
  const putanja = usePathname();
  // Posle linka iz prozora (korpa, prijava) Next zadržava stari sadržaj ovog dela, pa se sakriva po adresi.
  if (!jeProizvod(putanja)) return null;
  return (
    <UProzoru.Provider value>
      <Prozor putanja={putanja}>{children}</Prozor>
    </UProzoru.Provider>
  );
}

export function ProzorProizvoda({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AkoJeProizvod>{children}</AkoJeProizvod>
    </Suspense>
  );
}
