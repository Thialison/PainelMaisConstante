"use client";

import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Heart, MessageCircle, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Gancho, TipoGancho } from "@/lib/tipos";
import { useSalvo } from "@/lib/use-salvo";
import { cn, diaMes, numeroCurto } from "@/lib/utils";

const TIPOS: TipoGancho[] = ["Dor", "Identificação", "Contraste", "Novidade", "Lista", "Erro", "Curiosidade"];

/** Primeiro rascunho do modelo: números e falas entre aspas viram lacunas. A pessoa ajusta o resto. */
export function rascunhoDeModelo(transcricao: string): string {
  return transcricao
    .replace(/["“”][^"“”]+["“”]/g, '"[frase do seu público]"')
    .replace(/\b\d+([.,]\d+)?\s?(mil|%)?/g, "[número]")
    .replace(/@[\w.]+/g, "[perfil]");
}

export function BancoDeGanchos({ inicial }: { inicial: Gancho[] }) {
  const { itens, salvar } = useSalvo("ganchos", inicial);
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<TipoGancho | "Todos">("Todos");
  const [copiado, setCopiado] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return itens.filter(
      (g) =>
        (tipo === "Todos" || g.tipo === tipo) &&
        (!termo ||
          [g.transcricao, g.modelo, g.origem.perfil, ...g.tags].some((t) => t.toLowerCase().includes(termo)))
    );
  }, [itens, busca, tipo]);

  async function copiar(g: Gancho) {
    try {
      await navigator.clipboard.writeText(g.modelo);
      setCopiado(g.id);
      setTimeout(() => setCopiado(null), 1500);
    } catch {
      // sem acesso à área de transferência
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="text-muted-foreground absolute top-2.5 left-3 size-4" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por palavra, perfil ou tag"
            className="pl-9"
          />
        </div>
        <NovoGancho onSalvar={(g) => salvar([g, ...itens])} />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["Todos", ...TIPOS] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTipo(t)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
              tipo === t ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
            {t !== "Todos" ? ` · ${itens.filter((g) => g.tipo === t).length}` : ` · ${itens.length}`}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {filtrados.map((g) => (
          <Card key={g.id} className="gap-4">
            <CardContent className="flex h-full flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={g.tipo === "Dor" || g.tipo === "Erro" ? "destaque" : "default"}>{g.tipo}</Badge>
                <Badge variant="outline">{g.formato}</Badge>
                {g.exemplo ? <Badge variant="secondary">exemplo</Badge> : null}
              </div>

              <p className="font-titulo text-lg leading-snug">{g.modelo}</p>
              <blockquote className="text-muted-foreground border-l-2 pl-3 text-sm italic">“{g.transcricao}”</blockquote>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
                  {g.origem.link ? (
                    <a href={g.origem.link} target="_blank" rel="noreferrer" className="hover:text-primary inline-flex items-center gap-1 font-semibold">
                      {g.origem.perfil} <ExternalLink className="size-3" />
                    </a>
                  ) : g.exemplo ? null : (
                    <span>{g.origem.perfil}</span>
                  )}
                  {g.origem.data ? <span>{diaMes(g.origem.data)}</span> : null}
                  {g.origem.curtidas !== undefined ? (
                    <span className="inline-flex items-center gap-1"><Heart className="size-3" /> {numeroCurto(g.origem.curtidas)}</span>
                  ) : null}
                  {g.origem.comentarios !== undefined ? (
                    <span className="inline-flex items-center gap-1"><MessageCircle className="size-3" /> {g.origem.comentarios}</span>
                  ) : null}
                </div>
                <Button size="sm" variant="outline" onClick={() => copiar(g)}>
                  {copiado === g.id ? <Check /> : <Copy />}
                  {copiado === g.id ? "Copiado" : "Copiar modelo"}
                </Button>
              </div>

              {g.tags.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {g.tags.map((t) => (
                    <span key={t} className="text-muted-foreground bg-muted rounded px-1.5 py-0.5 text-[11px]">#{t}</span>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>

      {!filtrados.length ? (
        <p className="text-muted-foreground py-10 text-center text-sm">Nenhum gancho com esse filtro.</p>
      ) : null}
    </div>
  );
}

function NovoGancho({ onSalvar }: { onSalvar: (g: Gancho) => void }) {
  const [aberto, setAberto] = useState(false);
  const [perfil, setPerfil] = useState("");
  const [link, setLink] = useState("");
  const [transcricao, setTranscricao] = useState("");
  const [modelo, setModelo] = useState("");
  const [tipo, setTipo] = useState<TipoGancho>("Dor");

  function limpar() {
    setPerfil("");
    setLink("");
    setTranscricao("");
    setModelo("");
    setTipo("Dor");
  }

  function salvar() {
    if (!transcricao.trim()) return;
    onSalvar({
      id: `g-${Date.now()}`,
      salvoEm: new Date().toISOString().slice(0, 10),
      transcricao: transcricao.trim(),
      modelo: (modelo || rascunhoDeModelo(transcricao)).trim(),
      tipo,
      formato: "Reel",
      origem: { perfil: perfil.trim() || "sem perfil", link: link.trim() || undefined },
      tags: [],
    });
    limpar();
    setAberto(false);
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button><Plus /> Salvar gancho</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Salvar gancho</DialogTitle>
          <DialogDescription>
            Cole o que foi dito nos primeiros segundos. O modelo sai com as lacunas; ajuste o que precisar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="perfil">Perfil</Label>
              <Input id="perfil" value={perfil} onChange={(e) => setPerfil(e.target.value)} placeholder="@perfil" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="link">Link do post</Label>
              <Input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://instagram.com/reel/…" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="transcricao">Transcrição</Label>
            <Textarea
              id="transcricao"
              value={transcricao}
              onChange={(e) => {
                setTranscricao(e.target.value);
                setModelo(rascunhoDeModelo(e.target.value));
              }}
              placeholder="Ex.: 3 erros que fazem sua paciente desistir na segunda semana"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="modelo">Modelo</Label>
            <Textarea id="modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} placeholder="O modelo aparece aqui" />
          </div>
          <div className="grid gap-2">
            <Label>Tipo</Label>
            <div className="flex flex-wrap gap-2">
              {TIPOS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipo(t)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold",
                    tipo === t ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setAberto(false)}>Cancelar</Button>
          <Button onClick={salvar} disabled={!transcricao.trim()}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
