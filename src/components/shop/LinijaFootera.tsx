const linija = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// Linija nacrtana rukom od ivice do ivice, koja se na sredini uplete u srce. Odvaja podnožje od stranice.
// Levi i desni deo se rastežu do ivice ekrana, a srce uvek ostaje istog oblika.
export function LinijaFootera() {
  return (
    <div aria-hidden className="flex h-20 items-stretch overflow-hidden text-crimson">
      <svg viewBox="0 0 600 80" preserveAspectRatio="none" className="-mr-px h-full min-w-0 flex-1" {...linija}>
        <path vectorEffect="non-scaling-stroke" d="M0 58C70 50 130 66 210 61C290 56 340 50 420 56C490 61 540 60 600 58" />
      </svg>
      <svg viewBox="0 0 120 80" className="h-full w-[120px] shrink-0" {...linija}>
        <path d="M0 58C20 57 42 66 59 69C76 60 93 46 92 29C91 12 67 10 60 30C53 11 28 13 28 31C28 47 44 60 62 69C80 66 100 57 120 58" />
      </svg>
      <svg viewBox="0 0 600 80" preserveAspectRatio="none" className="-ml-px h-full min-w-0 flex-1" {...linija}>
        <path vectorEffect="non-scaling-stroke" d="M0 58C60 59 110 64 190 58C270 52 330 57 400 61C470 65 530 54 600 57" />
      </svg>
    </div>
  );
}
