import type { ReactNode } from "react";

// Za razliku od layout-a, template se pravi iznova na svakoj strani naloga, pa sadržaj svaki put meko uđe.
export default function NalogTemplate({ children }: { children: ReactNode }) {
  return <div className="nalog-ulaz flex min-w-0 flex-col gap-7">{children}</div>;
}
