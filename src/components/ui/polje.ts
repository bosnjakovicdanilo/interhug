// Isti izgled za sva polja: Input, Select i Textarea.
const velicine = {
  sm: "rounded-xl px-3 py-1.5 text-sm font-bold",
  md: "rounded-xl px-4 py-3 text-base font-medium",
};

export type VelicinaPolja = keyof typeof velicine;

export function poljeKlase({ greska, velicina = "md" }: { greska?: boolean; velicina?: VelicinaPolja } = {}) {
  return `w-full border-[1.5px] bg-snow outline-none transition placeholder:text-carbon/40 focus:border-wine disabled:opacity-50 ${
    velicine[velicina]
  } ${greska ? "border-crimson" : "border-carbon/15"}`;
}
