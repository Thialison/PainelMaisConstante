import { Cabecalho, Indicador } from "@/components/cabecalho";
import { GraficoSemanas } from "@/components/grafico-semanas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { bombou, metricas } from "@/lib/dados";
import { diaMes, numeroCurto, variacao } from "@/lib/utils";

export default function PaginaMetricas() {
  const { semanas, reelsDaSemana } = metricas;
  const [anterior, atual] = semanas.slice(-2);
  const primeira = semanas[0];
  const reels = [...reelsDaSemana].sort((a, b) => b.views - a.views);

  return (
    <>
      <Cabecalho
        titulo="Métricas"
        descricao={`Semana de ${diaMes(atual.semana)} no ${metricas.perfil}, comparada com a anterior. Um Reel "bombou" quando teve pelo menos o dobro das views da mediana da semana.`}
      />

      {metricas.exemplo ? (
        <p className="bg-destaque/10 text-destaque mb-5 rounded-lg px-4 py-2 text-sm">
          Números de exemplo. Eles passam a ser reais quando o Instagram for ligado (ver CLAUDE.md).
        </p>
      ) : null}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Views" valor={numeroCurto(atual.views)} variacao={variacao(atual.views, anterior.views)} detalhe="sobre a semana passada" />
        <Indicador rotulo="Salvamentos" valor={numeroCurto(atual.salvamentos)} variacao={variacao(atual.salvamentos, anterior.salvamentos)} />
        <Indicador rotulo="Novos seguidores" valor={`+${atual.novosSeguidores}`} variacao={variacao(atual.novosSeguidores, anterior.novosSeguidores)} detalhe={`${numeroCurto(metricas.seguidores)} no total`} />
        <Indicador rotulo="Alcance" valor={numeroCurto(atual.alcance)} variacao={variacao(atual.alcance, anterior.alcance)} />
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Views cresceram {variacao(atual.views, primeira.views)}% em {semanas.length} semanas</CardTitle>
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
          <CardDescription>Do mais visto ao menos visto</CardDescription>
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
                <TableHead className="text-right">Novos seguidores</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reels.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-semibold">
                    <span className="flex items-center gap-2">
                      {r.titulo}
                      {bombou(r, reelsDaSemana) ? <Badge variant="destaque">Bombou</Badge> : null}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{diaMes(r.data)}</TableCell>
                  <TableCell className="text-right tabular-nums">{numeroCurto(r.views)}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.salvamentos}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.compartilhamentos}</TableCell>
                  <TableCell className="text-right tabular-nums">+{r.novosSeguidores}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
