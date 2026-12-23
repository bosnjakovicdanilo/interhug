// Krug nacrtan rukom oko onoga što je trenutno otvoreno (meni, ikonice u headeru).
// Čim se pojavi, iscrta se kao olovkom (.krug-olovkom u globals.css).
export function Zaokruzeno({ className = "", mali }: { className?: string; mali?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute text-crimson ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path
        vectorEffect="non-scaling-stroke"
        className={`krug-olovkom ${mali ? "[--duzina:170px]" : ""}`}
        d="M64 3.5C41 0.5 12 3 4 14c-7 10.500 6 21 34 23 30 2 57-3 59-17C99 8 76 1.500 45 4.500 38 5.200 31 6.500 26 8.500"
      />
    </svg>
  );
}
