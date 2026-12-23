import { Suspense } from "react";
import { KosturProzora, SadrzajProzora } from "@/components/proizvod/SadrzajProzora";

// Naslov u kartici browsera je isti kao kad se proizvod otvori direktno.
export { generateMetadata, generateStaticParams } from "../../../proizvodi/[slug]/page";

// Klik na proizvod sa bilo koje stranice prodavnice otvara ga ovde, preko te stranice.
// Ista adresa otvorena direktno (deljenje, Google, osvežavanje) prikazuje celu stranicu, app/(shop)/proizvodi/[slug].
export default function ProizvodUProzoru({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<KosturProzora />}>
      <SadrzajProzora params={params} />
    </Suspense>
  );
}
