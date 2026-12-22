import type { ReactNode } from "react";
import { ProzorProizvoda } from "@/components/proizvod/ProzorProizvoda";

// Okvir prozora ostaje isti dok se proizvodi listaju levo i desno, menja se samo sadržaj.
export default function ProzorLayout({ children }: { children: ReactNode }) {
  return <ProzorProizvoda>{children}</ProzorProizvoda>;
}
