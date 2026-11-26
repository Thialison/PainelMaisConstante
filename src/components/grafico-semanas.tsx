"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SemanaMetricas } from "@/lib/tipos";
import { diaMes, numeroCurto } from "@/lib/utils";

type Medida = "views" | "salvamentos" | "novosSeguidores";

const NOMES: Record<Medida, string> = {
  views: "views",
  salvamentos: "salvamentos",
  novosSeguidores: "novos seguidores",
};

/** Barras por semana; a semana atual em verde, as anteriores em cinza. */
export function GraficoSemanas({ semanas, medida }: { semanas: SemanaMetricas[]; medida: Medida }) {
  const dados = semanas.map((s) => ({ semana: diaMes(s.semana), valor: s[medida] }));
  const ultima = dados.length - 1;

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} margin={{ top: 22, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="semana" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <YAxis width={56} tickLine={false} axisLine={false} tickFormatter={(v: number) => numeroCurto(v)} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: "var(--accent)" }}
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "var(--foreground)" }}
            formatter={(v) => [numeroCurto(Number(v)), NOMES[medida]]}
            labelFormatter={(l) => `Semana de ${l}`}
          />
          <Bar
            dataKey="valor"
            radius={[4, 4, 0, 0]}
            // Só a semana atual leva o número em cima (é dela que o título fala); as outras, no toque.
            label={(p: { index?: number; x?: number | string; y?: number | string; width?: number | string; value?: unknown }) =>
              p.index === ultima ? (
                <text
                  x={Number(p.x) + Number(p.width) / 2}
                  y={Number(p.y) - 8}
                  textAnchor="middle"
                  fill="var(--foreground)"
                  fontSize={12}
                  fontWeight={600}
                >
                  {numeroCurto(Number(p.value))}
                </text>
              ) : null
            }
          >
            {dados.map((d, i) => (
              <Cell key={d.semana} fill={i === ultima ? "var(--primary)" : "var(--chart-5)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
