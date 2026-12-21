"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCena } from "@/lib/format";

// Grafikoni analitike (zadatak 30), u brend bojama. Svaki grafikon ima jednu seriju,
// pa nema legende: naslov kaže šta je nacrtano, a tačne vrednosti su u tooltipu i u tabeli ispod.

const VINSKA = "#7F1416";
const MREZA = "#E5DCCC"; // paper-dark, tiha linija mreže
const TEKST = "#6B6152";

const kratakIznos = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)}K` : String(v));
const danIMesec = (dan: string) => {
  const [, m, d] = dan.split("-");
  return `${Number(d)}.${Number(m)}.`;
};
const MESECI = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"];
const nazivMeseca = (m: string) => {
  const [g, mm] = m.split("-");
  return `${MESECI[Number(mm) - 1]} ${g.slice(2)}`;
};

function Kutija({ label, redovi }: { label: string; redovi: [string, string][] }) {
  return (
    <div className="rounded-xl border border-carbon/10 bg-snow px-3 py-2 text-sm shadow-md">
      <p className="font-bold">{label}</p>
      {redovi.map(([n, v]) => (
        <p key={n} className="text-carbon/70">
          {n}: <b className="text-carbon">{v}</b>
        </p>
      ))}
    </div>
  );
}

type Dan = { dan: string; prihod: number; porudzbina: number };

// Stubići po danu: prodaja je retka (mnogo dana bez porudžbine), pa linija ne bi verno pokazala dane sa nulom.
export function PrihodPoDanima({ dani }: { dani: Dan[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={dani} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="15%">
          <CartesianGrid vertical={false} stroke={MREZA} />
          <XAxis
            dataKey="dan"
            tickFormatter={danIMesec}
            tick={{ fill: TEKST, fontSize: 12 }}
            axisLine={{ stroke: MREZA }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis tickFormatter={kratakIznos} tick={{ fill: TEKST, fontSize: 12 }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            cursor={{ fill: "#EFE8DC" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <Kutija
                  label={danIMesec((payload[0].payload as Dan).dan)}
                  redovi={[
                    ["Prihod", formatCena((payload[0].payload as Dan).prihod)],
                    ["Porudžbina", String((payload[0].payload as Dan).porudzbina)],
                  ]}
                />
              ) : null
            }
          />
          <Bar dataKey="prihod" fill={VINSKA} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

type Mesec = { mesec: string; prihod: number; porudzbina: number };

export function PrihodPoMesecima({ meseci }: { meseci: Mesec[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={meseci} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={MREZA} />
          <XAxis dataKey="mesec" tickFormatter={nazivMeseca} tick={{ fill: TEKST, fontSize: 12 }} axisLine={{ stroke: MREZA }} tickLine={false} />
          <YAxis tickFormatter={kratakIznos} tick={{ fill: TEKST, fontSize: 12 }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            cursor={{ fill: "#EFE8DC" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <Kutija
                  label={nazivMeseca((payload[0].payload as Mesec).mesec)}
                  redovi={[
                    ["Prihod", formatCena((payload[0].payload as Mesec).prihod)],
                    ["Porudžbina", String((payload[0].payload as Mesec).porudzbina)],
                  ]}
                />
              ) : null
            }
          />
          <Bar
            dataKey="prihod"
            fill={VINSKA}
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
            label={{ position: "top", fill: TEKST, fontSize: 11, formatter: (v: unknown) => (Number(v) ? kratakIznos(Number(v)) : "") }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

type Proizvod = { proizvodId: string; naziv: string; sifra: string; komada: number; prihod: number };

export function Najprodavaniji({ proizvodi }: { proizvodi: Proizvod[] }) {
  if (proizvodi.length === 0) return <p className="py-10 text-center text-carbon/60">Nema prodaje u ovom periodu.</p>;
  const visina = proizvodi.length * 40 + 16;
  return (
    <div className="w-full" style={{ height: visina }}>
      <ResponsiveContainer>
        <BarChart data={proizvodi} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="naziv"
            width={150}
            tick={{ fill: "#171717", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#EFE8DC" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <Kutija
                  label={`${(payload[0].payload as Proizvod).sifra} · ${(payload[0].payload as Proizvod).naziv}`}
                  redovi={[
                    ["Prodato", `${(payload[0].payload as Proizvod).komada} kom`],
                    ["Prihod", formatCena((payload[0].payload as Proizvod).prihod)],
                  ]}
                />
              ) : null
            }
          />
          <Bar
            dataKey="komada"
            fill={VINSKA}
            maxBarSize={24}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
            label={{ position: "right", fill: TEKST, fontSize: 12, formatter: (v: unknown) => `${v}` }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
