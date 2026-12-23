"use client";

import { useEffect, useRef, type PointerEvent, type RefObject } from "react";

const VISINA = 150; // cela staza u pikselima
const NAJMANJI = 34; // najmanja visina crvenog dela

// Mali crveni skrol na sredini desne ivice. Bez „okvir“ prati celu stranicu, a sa njim prozor koji se skroluje.
// Na telefonu se ne vidi, tamo browser već ima svoj.
export function Skrol({ okvir }: { okvir?: RefObject<HTMLElement | null> }) {
  const staza = useRef<HTMLDivElement>(null);
  const palac = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = okvir?.current ?? document.documentElement;
    const izvor = okvir?.current ?? window;
    let kadar = 0;

    function nacrtaj() {
      kadar = 0;
      if (!staza.current || !palac.current) return;
      const prostor = el.scrollHeight - el.clientHeight;
      staza.current.style.visibility = prostor > 4 ? "visible" : "hidden";
      const visina = Math.max(NAJMANJI, (el.clientHeight / el.scrollHeight) * VISINA);
      palac.current.style.height = `${visina}px`;
      palac.current.style.translate = `0 ${prostor > 0 ? (el.scrollTop / prostor) * (VISINA - visina) : 0}px`;
    }
    const zakazi = () => {
      kadar ||= requestAnimationFrame(nacrtaj);
    };

    nacrtaj();
    izvor.addEventListener("scroll", zakazi, { passive: true });
    window.addEventListener("resize", zakazi);
    // Sadržaj se produži kad stignu proizvodi
    const posmatrac = new ResizeObserver(zakazi);
    posmatrac.observe(okvir?.current?.firstElementChild ?? document.body);
    return () => {
      cancelAnimationFrame(kadar);
      izvor.removeEventListener("scroll", zakazi);
      window.removeEventListener("resize", zakazi);
      posmatrac.disconnect();
    };
  }, [okvir]);

  // Klik na stazu ili prevlačenje pomera stranicu
  function pomeri(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !palac.current) return;
    const el = okvir?.current ?? document.documentElement;
    const visina = palac.current.offsetHeight;
    const udeo = (e.clientY - e.currentTarget.getBoundingClientRect().top - visina / 2) / (VISINA - visina);
    el.scrollTo({ top: Math.min(1, Math.max(0, udeo)) * (el.scrollHeight - el.clientHeight), behavior: "instant" });
  }

  return (
    <div
      ref={staza}
      aria-hidden
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        pomeri(e);
      }}
      onPointerMove={pomeri}
      style={{ height: VISINA, visibility: "hidden" }}
      className={`group/skrol right-0 top-1/2 z-40 hidden w-4 -translate-y-1/2 cursor-pointer touch-none pointer-fine:block ${okvir ? "absolute" : "fixed"}`}
    >
      <span className="absolute inset-y-0 right-[7px] w-0.5 rounded-full bg-wine/15" />
      <div
        ref={palac}
        className="absolute right-1.5 top-0 w-1 rounded-full bg-crimson transition-[width,right] group-hover/skrol:right-[5px] group-hover/skrol:w-1.5"
      />
    </div>
  );
}
