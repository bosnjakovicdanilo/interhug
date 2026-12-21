import type { ReactNode } from "react";

// Primarne boje za status, sekundarne samo za akcente kolekcija (po Brand Guidelines)
type Ton =
  | "wine"
  | "crimson"
  | "carbon"
  | "snow"
  | "pacific-cyan"
  | "sea-green"
  | "velvet-orchid"
  | "old-rose"
  | "tangerine";

const tonovi: Record<Ton, string> = {
  wine: "bg-wine text-snow",
  crimson: "bg-crimson text-snow",
  carbon: "bg-carbon text-snow",
  snow: "bg-snow text-carbon",
  "pacific-cyan": "bg-pacific-cyan text-snow",
  "sea-green": "bg-sea-green text-snow",
  "velvet-orchid": "bg-velvet-orchid text-snow",
  "old-rose": "bg-old-rose text-carbon",
  tangerine: "bg-tangerine text-carbon",
};

export function Badge({ ton = "snow", children, className = "" }: { ton?: Ton; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${tonovi[ton]} ${className}`}
    >
      {children}
    </span>
  );
}
