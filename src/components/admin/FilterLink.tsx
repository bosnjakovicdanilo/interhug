import Link from "next/link";

type FilterLinkProps = {
  href: string;
  aktivan: boolean;
  naziv: string;
  broj?: number;
};

// Dugme za filter iznad lista u adminu. Izgleda kao filteri u prodavnici.
export function FilterLink({ href, aktivan, naziv, broj }: FilterLinkProps) {
  return (
    <Link
      href={href}
      aria-current={aktivan ? "true" : undefined}
      className={`flex shrink-0 items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-sm font-bold transition ${
        aktivan ? "border-carbon bg-carbon text-snow" : "border-carbon/20 hover:border-carbon"
      }`}
    >
      {naziv}
      {broj !== undefined && <span className="text-xs opacity-70">{broj}</span>}
    </Link>
  );
}
