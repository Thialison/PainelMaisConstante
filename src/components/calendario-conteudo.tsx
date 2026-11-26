"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ItemCalendario, StatusRoteiro } from "@/lib/tipos";
import { cn, diaMes } from "@/lib/utils";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

// Do mais cru ao pronto: cinza → verde claro → verde → laranja (no ar).
const COR_STATUS: Record<StatusRoteiro, string> = {
  Ideia: "bg-muted text-muted-foreground",
  Roteiro: "bg-chart-3/20 text-chart-3",
  Gravado: "bg-primary/20 text-primary",
  Agendado: "bg-primary text-primary-foreground",
  Publicado: "bg-destaque/20 text-destaque",
};

const ORDEM: StatusRoteiro[] = ["Ideia", "Roteiro", "Gravado", "Agendado", "Publicado"];

const semAvisos = () => () => {};

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function CalendarioConteudo({ itens }: { itens: ItemCalendario[] }) {
  // A data de hoje só é lida no navegador: a página é gerada antes, no build (aí "hoje" fica vazio
  // e o calendário mostra o mês do primeiro item).
  const hoje = useSyncExternalStore(semAvisos, () => iso(new Date()), () => "");
  const [escolhido, setEscolhido] = useState<Date | null>(null);
  const [aberto, setAberto] = useState<string | null>(null);

  const mes = useMemo(() => {
    if (escolhido) return escolhido;
    const [a, m] = (hoje || itens[0]?.data || "2026-01-01").split("-").map(Number);
    return new Date(a, m - 1, 1);
  }, [escolhido, hoje, itens]);

  // Grade de segunda a domingo cobrindo o mês inteiro.
  const dias = useMemo(() => {
    const inicio = new Date(mes);
    inicio.setDate(1 - ((mes.getDay() + 6) % 7));
    const fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 0);
    const lista: Date[] = [];
    for (const d = new Date(inicio); d <= fim || lista.length % 7; d.setDate(d.getDate() + 1)) {
      lista.push(new Date(d));
    }
    return lista;
  }, [mes]);

  const porDia = useMemo(() => {
    const mapa = new Map<string, ItemCalendario[]>();
    for (const i of itens) mapa.set(i.data, [...(mapa.get(i.data) ?? []), i]);
    return mapa;
  }, [itens]);

  const doMes = itens.filter((i) => i.data.startsWith(iso(mes).slice(0, 7)));
  const proximos = [...itens]
    .filter((i) => (hoje ? i.data >= hoje : true))
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, 6);
  const selecionado = itens.find((i) => i.id === aberto);

  function mudarMes(delta: number) {
    setEscolhido(new Date(mes.getFullYear(), mes.getMonth() + delta, 1));
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="gap-3">
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="outline" onClick={() => mudarMes(-1)} aria-label="Mês anterior"><ChevronLeft /></Button>
              <h2 className="w-44 text-center text-xl font-semibold capitalize">{MESES[mes.getMonth()]} {mes.getFullYear()}</h2>
              <Button size="icon" variant="outline" onClick={() => mudarMes(1)} aria-label="Próximo mês"><ChevronRight /></Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ORDEM.map((s) => (
                <span key={s} className={cn("rounded px-2 py-0.5 text-[11px] font-semibold", COR_STATUS[s])}>
                  {s} · {doMes.filter((i) => i.status === s).length}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-border">
            {DIAS.map((d) => (
              <div key={d} className="bg-card text-muted-foreground px-2 py-1.5 text-center text-[11px] font-semibold uppercase">{d}</div>
            ))}
            {dias.map((d) => {
              const chave = iso(d);
              const doDia = porDia.get(chave) ?? [];
              const foraDoMes = d.getMonth() !== mes.getMonth();
              return (
                <div key={chave} className={cn("bg-card min-h-24 p-1.5 sm:min-h-28", foraDoMes && "bg-background/60")}>
                  <p
                    className={cn(
                      "mb-1 inline-flex size-6 items-center justify-center rounded-full text-xs",
                      foraDoMes ? "text-muted-foreground/50" : "text-muted-foreground",
                      chave === hoje && "bg-primary text-primary-foreground font-bold"
                    )}
                  >
                    {d.getDate()}
                  </p>
                  <div className="space-y-1">
                    {doDia.map((i) => (
                      <button
                        key={i.id}
                        onClick={() => setAberto(i.id)}
                        className={cn(
                          "block w-full truncate rounded px-1.5 py-1 text-left text-[11px] font-semibold",
                          COR_STATUS[i.status],
                          aberto === i.id && "ring-ring ring-2"
                        )}
                        title={i.gancho}
                      >
                        {i.gancho}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {selecionado ? (
          <Card className="border-primary/40">
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded px-2 py-0.5 text-xs font-semibold", COR_STATUS[selecionado.status])}>{selecionado.status}</span>
                <Badge variant="outline">{selecionado.formato}</Badge>
                {selecionado.origem ? <Badge variant="secondary">{selecionado.origem}</Badge> : null}
              </div>
              <p className="text-muted-foreground text-xs">{diaMes(selecionado.data)} · {selecionado.plataformas.join(", ")}</p>
              <p className="font-titulo text-lg leading-snug">{selecionado.gancho}</p>
              <div>
                <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">Ângulo</p>
                <p className="mt-1 text-sm">{selecionado.angulo}</p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <Card className="gap-3">
          <CardContent>
            <h2 className="mb-3 text-lg font-semibold">Próximos</h2>
            <div className="space-y-3">
              {proximos.map((i) => (
                <button key={i.id} onClick={() => setAberto(i.id)} className="block w-full text-left">
                  <p className="text-muted-foreground text-xs">{diaMes(i.data)} · {i.formato} · {i.status}</p>
                  <p className="text-sm font-semibold hover:text-primary">{i.gancho}</p>
                </button>
              ))}
              {!proximos.length ? <p className="text-muted-foreground text-sm">Nada planejado. Rode /roteiro no Claude Code.</p> : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
