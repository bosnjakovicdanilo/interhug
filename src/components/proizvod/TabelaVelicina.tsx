import type { RedTabele } from "@/lib/tabela-velicina";

export function TabelaVelicina({ redovi, izabrana }: { redovi: RedTabele[]; izabrana?: string }) {
  return (
    <div className="flex flex-col gap-4">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-carbon/15 text-sm text-carbon/70">
            <th scope="col" className="px-3 py-2.5 font-medium">Veličina</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Širina</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Dužina</th>
          </tr>
        </thead>
        <tbody>
          {redovi.map((r) => (
            <tr key={r.velicina} className={`border-b border-carbon/10 ${r.velicina === izabrana ? "bg-snow" : ""}`}>
              <th scope="row" className="px-3 py-2.5 font-bold">{r.velicina}</th>
              <td className="px-3 py-2.5">{r.sirina} cm</td>
              <td className="px-3 py-2.5">{r.duzina} cm</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-carbon/70">
        Širina se meri ispod pazuha, a dužina od ramena do dna. Najlakše je da položiš na ravno majicu koja ti dobro stoji i uporediš mere.
      </p>
    </div>
  );
}
