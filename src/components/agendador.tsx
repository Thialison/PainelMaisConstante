"use client";

import { useState } from "react";
import { Check, Copy, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { gerarLegenda, LIMITES } from "@/lib/legenda";
import type { Plataforma, PostAgendado } from "@/lib/tipos";
import { useSalvo } from "@/lib/use-salvo";
import { cn, diaMes } from "@/lib/utils";

const PLATAFORMAS: Plataforma[] = ["Instagram", "TikTok", "YouTube Shorts", "LinkedIn", "Threads"];

export function Agendador({ inicial }: { inicial: PostAgendado[] }) {
  const { itens, salvar } = useSalvo("agendados", inicial);
  const [gancho, setGancho] = useState("");
  const [texto, setTexto] = useState("");
  const [escolhidas, setEscolhidas] = useState<Plataforma[]>(["Instagram", "TikTok"]);
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("12:00");
  const [legendas, setLegendas] = useState<Partial<Record<Plataforma, string>>>({});
  const [copiada, setCopiada] = useState<string | null>(null);

  const gerou = escolhidas.some((p) => legendas[p]);
  const fila = [...itens].sort((a, b) => a.quando.localeCompare(b.quando));

  function alternar(p: Plataforma) {
    setEscolhidas((atual) => (atual.includes(p) ? atual.filter((x) => x !== p) : [...atual, p]));
  }

  function gerar() {
    const novas: Partial<Record<Plataforma, string>> = {};
    for (const p of escolhidas) novas[p] = gerarLegenda(p, gancho, texto);
    setLegendas(novas);
  }

  function agendar() {
    if (!gancho.trim() || !dia || !escolhidas.length) return;
    // Uma legenda por plataforma, separadas por título, para copiar na hora de publicar.
    const legenda = escolhidas
      .map((p) => `— ${p} —\n${legendas[p] ?? gerarLegenda(p, gancho, texto)}`)
      .join("\n\n");
    salvar([
      ...itens,
      {
        id: `a-${Date.now()}`,
        quando: `${dia}T${hora}`,
        plataformas: escolhidas,
        titulo: gancho.trim(),
        legenda,
        status: "Agendado",
      },
    ]);
    setGancho("");
    setTexto("");
    setLegendas({});
    setDia("");
  }

  async function copiar(id: string, valor: string) {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiada(id);
      setTimeout(() => setCopiada(null), 1500);
    } catch {
      // sem acesso à área de transferência
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Novo post</CardTitle>
          <CardDescription>Use um gancho do banco ou do calendário na primeira linha.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="gancho">Gancho</Label>
            <Input id="gancho" value={gancho} onChange={(e) => setGancho(e.target.value)} placeholder="Pare de mandar o plano alimentar em PDF." />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="texto">O que o post mostra</Label>
            <Textarea id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="No +Constante a paciente vê a refeição da vez e marca o que comeu." />
          </div>

          <div className="grid gap-2">
            <Label>Plataformas</Label>
            <div className="flex flex-wrap gap-2">
              {PLATAFORMAS.map((p) => (
                <label
                  key={p}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold",
                    escolhidas.includes(p) ? "border-primary bg-primary/10" : "text-muted-foreground"
                  )}
                >
                  <Checkbox checked={escolhidas.includes(p)} onCheckedChange={() => alternar(p)} />
                  {p}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
            <div className="grid gap-2">
              <Label htmlFor="dia">Dia</Label>
              <Input id="dia" type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hora">Hora</Label>
              <Input id="hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={gerar} disabled={!gancho.trim() || !escolhidas.length}>
              <Sparkles /> Gerar legendas
            </Button>
            <Button onClick={agendar} disabled={!gancho.trim() || !dia || !escolhidas.length}>
              Agendar em {escolhidas.length} {escolhidas.length === 1 ? "plataforma" : "plataformas"}
            </Button>
          </div>

          {gerou ? (
            <Tabs defaultValue={escolhidas.find((p) => legendas[p])}>
              <TabsList className="h-auto flex-wrap">
                {escolhidas.filter((p) => legendas[p] !== undefined).map((p) => (
                  <TabsTrigger key={p} value={p}>{p}</TabsTrigger>
                ))}
              </TabsList>
              {escolhidas.filter((p) => legendas[p] !== undefined).map((p) => {
                const valor = legendas[p] ?? "";
                return (
                  <TabsContent key={p} value={p} className="grid gap-2">
                    <Textarea
                      value={valor}
                      onChange={(e) => setLegendas((l) => ({ ...l, [p]: e.target.value }))}
                      className="min-h-40"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className={valor.length > LIMITES[p] ? "text-destructive" : "text-muted-foreground"}>
                        {valor.length} de {LIMITES[p]} caracteres
                      </span>
                      <Button size="sm" variant="ghost" onClick={() => copiar(p, valor)}>
                        {copiada === p ? <Check /> : <Copy />} Copiar
                      </Button>
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fila</CardTitle>
          <CardDescription>{fila.filter((f) => f.status === "Agendado").length} posts agendados</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {fila.map((f) => (
            <div key={f.id} className="rounded-lg border p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{f.titulo}</p>
                  <p className="text-muted-foreground text-xs">
                    {diaMes(f.quando.slice(0, 10))} às {f.quando.slice(11)} · {f.plataformas.join(", ")}
                  </p>
                </div>
                <Badge variant={f.status === "Agendado" ? "default" : "secondary"}>{f.status}</Badge>
              </div>
              <div className="mt-2 flex gap-1">
                {f.legenda ? (
                  <Button size="sm" variant="ghost" onClick={() => copiar(f.id, f.legenda)}>
                    {copiada === f.id ? <Check /> : <Copy />} Copiar legendas
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => salvar(itens.filter((i) => i.id !== f.id))}
                >
                  <Trash2 /> Tirar da fila
                </Button>
              </div>
            </div>
          ))}
          {!fila.length ? <p className="text-muted-foreground text-sm">Nada na fila.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
