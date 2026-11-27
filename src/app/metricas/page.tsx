import { atualizarMetricas } from "@/app/acoes";
import { BotaoAtualizar } from "@/components/botao-atualizar";
import { Cabecalho, Indicador } from "@/components/cabecalho";
import { GraficoSemanas } from "@/components/grafico-semanas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { bombou, carregarMetricas } from "@/lib/dados";
import type { Metricas } from "@/lib/tipos";
import { diaMes, numeroCurto, variacao } from "@/lib/utils";

export default async function PaginaMetricas() {
  const metricas = await carregarMetricas();
  const { semanas, reelsDaSemana } = metricas;
  const [anterior, atual] = semanas.slice(-2);
  // Crescimento contado da primeira semana com views (conta nova começa com semanas zeradas).
  const base = semanas.find((s) => s.views > 0);
  const crescimento = base && base !== atual ? variacao(atual.views, base.views) : undefined;
  const tituloViews =
    crescimento === undefined || !base
      ? "Views por semana"
      : crescimento >= 0
        ? `Views cresceram ${crescimento}% desde ${diaMes(base.semana)}`
        : `Views caíram ${-crescimento}% desde ${diaMes(base.semana)}`;
  const reels = [...reelsDaSemana].sort((a, b) => b.views - a.views);

  return (
    <>
      <Cabecalho
        titulo="Métricas"
        descricao={`Semana de ${diaMes(atual.semana)} no ${metricas.perfil}, comparada com a anterior. Um Reel "bombou" quando teve pelo menos o dobro das views da mediana da semana.`}
        acoes={<BotaoAtualizar acao={atualizarMetricas} />}
      />

      <OrigemDosNumeros metricas={metricas} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Views" valor={numeroCurto(atual.views)} variacao={variacao(atual.views, anterior.views)} detalhe={anterior.views ? "sobre a semana passada" : undefined} />
        <Indicador rotulo="Salvamentos" valor={numeroCurto(atual.salvamentos)} variacao={variacao(atual.salvamentos, anterior.salvamentos)} />
        <Indicador rotulo="Novos seguidores" valor={`+${atual.novosSeguidores}`} variacao={variacao(atual.novosSeguidores, anterior.novosSeguidores)} detalhe={`${numeroCurto(metricas.seguidores)} no total`} />
        <Indicador rotulo="Alcance" valor={numeroCurto(atual.alcance)} variacao={variacao(atual.alcance, anterior.alcance)} />
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{tituloViews}</CardTitle>
            <CardDescription>Views por semana; a semana atual em verde</CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoSemanas semanas={semanas} medida="views" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>+{atual.novosSeguidores} seguidores nesta semana</CardTitle>
            <CardDescription>Novos seguidores por semana</CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoSemanas semanas={semanas} medida="novosSeguidores" />
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Reels da semana</CardTitle>
          <CardDescription>{metricas.reelsPeriodo ? `${metricas.reelsPeriodo}, do mais visto ao menos visto` : "Do mais visto ao menos visto"}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reel</TableHead>
                <TableHead>Dia</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-right">Salvamentos</TableHead>
                <TableHead className="text-right">Compart.</TableHead>
                <TableHead className="text-right" title="O Instagram não informa seguidores por Reel">Novos seguidores</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reels.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-semibold">
                    <span className="flex items-center gap-2">
                      {r.link ? (
                        <a href={r.link} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline">
                          {r.titulo}
                        </a>
                      ) : (
                        r.titulo
                      )}
                      {bombou(r, reelsDaSemana) ? <Badge variant="destaque">Bombou</Badge> : null}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{diaMes(r.data)}</TableCell>
                  <TableCell className="text-right tabular-nums">{numeroCurto(r.views)}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.salvamentos}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.compartilhamentos}</TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">
                    {r.novosSeguidores === undefined ? "—" : `+${r.novosSeguidores}`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

/** Diz de onde vieram os números: do Instagram (com a hora da leitura) ou do arquivo de exemplo. */
function OrigemDosNumeros({ metricas }: { metricas: Metricas }) {
  if (metricas.fonte === "instagram") {
    const hora = new Date(metricas.atualizadoEm).toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    return (
      <div className="mb-5 space-y-2">
        <p className="bg-primary/10 text-primary rounded-lg px-4 py-2 text-sm">
          Números reais do Instagram, lidos em {hora}. Atualizam sozinhos a cada hora, ou na hora pelo botão.
        </p>
        {metricas.aviso ? <p className="bg-destaque/10 text-destaque rounded-lg px-4 py-2 text-sm">{metricas.aviso}</p> : null}
      </div>
    );
  }
  return (
    <p className="bg-destaque/10 text-destaque mb-5 rounded-lg px-4 py-2 text-sm">
      {metricas.aviso ? `${metricas.aviso.replace(/\.$/, "")}. ` : ""}Por enquanto, os números abaixo são de exemplo.
    </p>
  );
}
