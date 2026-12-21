import type { StatusPorudzbine } from "@/db/schema/porudzbine";
import { STATUS_INFO } from "./statusi";

export function StatusOznaka({ status }: { status: StatusPorudzbine }) {
  const s = STATUS_INFO[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${s.klase}`}>
      {s.naziv}
    </span>
  );
}
