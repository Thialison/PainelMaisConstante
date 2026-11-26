import { ExternalLink, Heart, MessageCircle } from "lucide-react";
import { Cabecalho } from "@/components/cabecalho";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { concorrentes } from "@/lib/dados";
import { diaMes, numeroCurto } from "@/lib/utils";

export default function PaginaConcorrentes() {
  // Todos os posts juntos, do mais curtido ao menos, para ver o que funcionou no mercado.
  const ranking = concorrentes.perfis
    .flatMap((p) => p.melhores.map((m) => ({ ...m, perfil: p.perfil, seguidores: p.seguidores })))
    .sort((a, b) => b.curtidas - a.curtidas);

  return (
    <>
      <Cabecalho
        titulo="Concorrentes"
        descricao={`Os melhores posts dos perfis que você acompanha. Última coleta em ${diaMes(concorrentes.coletadoEm)}; para atualizar, use /concorrentes no Claude Code.`}
      />

      <Card>
        <CardHeader>
          <CardTitle>Melhores posts da semana</CardTitle>
          <CardDescription>
            Curtidas por post e, entre parênteses, curtidas a cada 100 seguidores (mostra quem engaja mais para o tamanho que tem)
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
                <p className="text-muted-foreground">Sem posts medidos na última coleta.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      <p className="text-muted-foreground mt-6 text-xs">{concorrentes.como}</p>
    </>
  );
}
