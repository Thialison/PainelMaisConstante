import { ExternalLink, Heart, MessageCircle } from "lucide-react";
import { atualizarConcorrentes } from "@/app/acoes";
import { BotaoAtualizar } from "@/components/botao-atualizar";
import { Cabecalho } from "@/components/cabecalho";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { carregarConcorrentes } from "@/lib/dados";
import type { Concorrentes } from "@/lib/tipos";
import { diaMes, numeroCurto } from "@/lib/utils";

export default async function PaginaConcorrentes() {
  const concorrentes = await carregarConcorrentes();
  // Todos os posts juntos, do mais curtido ao menos, para ver o que funcionou no mercado.
  const ranking = concorrentes.perfis
    .flatMap((p) => p.melhores.map((m) => ({ ...m, perfil: p.perfil, seguidores: p.seguidores })))
    .sort((a, b) => b.curtidas - a.curtidas);

  return (
    <>
      <Cabecalho
        titulo="Concorrentes"
        descricao="Os melhores posts recentes dos perfis que você acompanha. Para incluir ou tirar um perfil, use /concorrentes no Claude Code."
        acoes={<BotaoAtualizar acao={atualizarConcorrentes} />}
      />

      <OrigemDosNumeros concorrentes={concorrentes} />

      <Card>
        <CardHeader>
          <CardTitle>Melhores posts recentes</CardTitle>
          <CardDescription>
            Os 3 mais curtidos entre os 25 últimos posts de cada perfil. Entre parênteses, curtidas a cada 100 seguidores (mostra quem engaja mais para o tamanho que tem)
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {ranking.map((r, i) => (
            <div key={r.link} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
              <span className="font-titulo text-muted-foreground w-6 text-lg">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{r.resumo}</p>
                <p className="text-muted-foreground text-xs">
                  {r.perfil} · {diaMes(r.data)} · {r.formato}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Heart className="text-destaque size-4" /> {numeroCurto(r.curtidas)}
                  <span className="text-muted-foreground text-xs">({((r.curtidas / r.seguidores) * 100).toFixed(1).replace(".", ",")})</span>
                </span>
                <span className="text-muted-foreground inline-flex items-center gap-1"><MessageCircle className="size-4" /> {r.comentarios}</span>
                <a href={r.link} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1 text-xs font-semibold">
                  Abrir <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <section className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {concorrentes.perfis.map((p) => (
          <Card key={p.perfil}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <a href={`https://www.instagram.com/${p.perfil.slice(1)}/`} target="_blank" rel="noreferrer" className="hover:text-primary">
                  {p.perfil}
                </a>
                <Badge variant="outline">{numeroCurto(p.seguidores)} seguidores</Badge>
              </CardTitle>
              <CardDescription>{p.nome} · {p.posts.toLocaleString("pt-BR")} posts · {p.ritmo}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">{p.linha}</p>
              {p.melhores.length ? (
                (() => {
                  const melhor = [...p.melhores].sort((a, b) => b.curtidas - a.curtidas)[0];
                  return (
                    <p>
                      Melhor post: <span className="font-semibold">{melhor.resumo}</span>{" "}
                      <span className="text-muted-foreground">({numeroCurto(melhor.curtidas)} curtidas)</span>
                    </p>
                  );
                })()
              ) : (
                <p className="text-muted-foreground">Sem posts recentes.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      <p className="text-muted-foreground mt-6 text-xs">{concorrentes.como}</p>
    </>
  );
}

/** Diz se os números vieram do Instagram (e quando) ou do arquivo da pesquisa. */
function OrigemDosNumeros({ concorrentes }: { concorrentes: Concorrentes }) {
  if (concorrentes.fonte === "instagram" && concorrentes.atualizadoEm) {
    const hora = new Date(concorrentes.atualizadoEm).toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    return (
      <div className="mb-5 space-y-2">
        <p className="bg-primary/10 text-primary rounded-lg px-4 py-2 text-sm">
          Números do Instagram, lidos em {hora}. Atualizam sozinhos uma vez por dia, ou na hora pelo botão.
        </p>
        {concorrentes.aviso ? <p className="bg-destaque/10 text-destaque rounded-lg px-4 py-2 text-sm">{concorrentes.aviso}</p> : null}
      </div>
    );
  }
  return (
    <p className="bg-destaque/10 text-destaque mb-5 rounded-lg px-4 py-2 text-sm">
      {concorrentes.aviso ? `${concorrentes.aviso.replace(/\.$/, "")}. ` : ""}Por enquanto, os números são da coleta de{" "}
      {diaMes(concorrentes.coletadoEm)}.
    </p>
  );
}
