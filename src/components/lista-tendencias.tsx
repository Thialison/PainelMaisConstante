"use client";

import { useState } from "react";
import { ExternalLink, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Potencial, Tendencias } from "@/lib/tipos";
import { cn, diaMes } from "@/lib/utils";

const ORDEM: Potencial[] = ["Alto", "Médio", "Baixo"];

export function ListaTendencias({ dados }: { dados: Tendencias }) {
  const [filtro, setFiltro] = useState<Potencial | "Todos">("Todos");
  const itens = [...dados.itens]
    .filter((t) => filtro === "Todos" || t.potencial === filtro)
    .sort((a, b) => ORDEM.indexOf(a.potencial) - ORDEM.indexOf(b.potencial) || b.data.localeCompare(a.data));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(["Todos", ...ORDEM] as const).map((p) => (
            <button
              key={p}
              onClick={() => setFiltro(p)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold",
                filtro === p ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p === "Todos" ? "Todos" : `Potencial ${p.toLowerCase()}`} ·{" "}
              {p === "Todos" ? dados.itens.length : dados.itens.filter((t) => t.potencial === p).length}
            </button>
          ))}
        </div>

        {itens.map((t) => (
          <Card key={t.id} className={cn("gap-3", t.potencial === "Alto" && "border-destaque/40")}>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={t.potencial === "Alto" ? "destaque" : t.potencial === "Médio" ? "default" : "secondary"}>
                  {t.potencial === "Alto" ? <Flame /> : null} Potencial {t.potencial.toLowerCase()}
                </Badge>
                <span className="text-muted-foreground text-xs">{diaMes(t.data)} · {t.fonte}</span>
              </div>
              <div>
                <h2 className="text-lg font-semibold">{t.titulo}</h2>
                <p className="text-muted-foreground mt-1 text-sm">{t.resumo}</p>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-wide">Gancho sugerido</p>
                <p className="font-titulo mt-1">{t.ganchoSugerido}</p>
              </div>
              {t.link ? (
                <a href={t.link} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1 text-xs font-semibold">
                  Ver a fonte <ExternalLink className="size-3" />
                </a>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Fontes acompanhadas</CardTitle>
          <CardDescription>O /tendencias lê estas {dados.fontes.length}. Para mudar, edite dados/tendencias.json.</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-1.5 text-sm">
            {dados.fontes.map((f, i) => (
              <li key={f.link} className="flex gap-2">
                <span className="text-muted-foreground w-5 tabular-nums">{i + 1}.</span>
                <a href={f.link} target="_blank" rel="noreferrer" className="hover:text-primary">{f.nome}</a>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
