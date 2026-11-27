import Link from "next/link";
import { ArrowRight, Flame, Newspaper, Send } from "lucide-react";
import { Cabecalho, Indicador } from "@/components/cabecalho";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { agendados, bombou, calendario, carregarMetricas, ganchos, tendencias } from "@/lib/dados";
import { diaMes, numeroCurto, variacao } from "@/lib/utils";

export default async function VisaoGeral() {
  const metricas = await carregarMetricas();
  const [anterior, atual] = metricas.semanas.slice(-2);
  const quentes = metricas.reelsDaSemana.filter((r) => bombou(r, metricas.reelsDaSemana));
  const proximos = [...agendados]
    .filter((a) => a.status === "Agendado")
    .sort((a, b) => a.quando.localeCompare(b.quando))
    .slice(0, 3);
  const semRoteiro = calendario.filter((c) => c.status === "Ideia").length;
  const altas = tendencias.itens.filter((t) => t.potencial === "Alto");

  return (
    <>
      <Cabecalho
        titulo="Visão geral"
        descricao={`Semana de ${diaMes(atual.semana)} no ${metricas.perfil}: o que cresceu, o que está agendado e o que vale gravar.`}
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Views" valor={numeroCurto(atual.views)} variacao={variacao(atual.views, anterior.views)} detalhe={anterior.views ? "sobre a semana passada" : undefined} />
        <Indicador rotulo="Salvamentos" valor={numeroCurto(atual.salvamentos)} variacao={variacao(atual.salvamentos, anterior.salvamentos)} />
        <Indicador rotulo="Novos seguidores" valor={`+${atual.novosSeguidores}`} variacao={variacao(atual.novosSeguidores, anterior.novosSeguidores)} />
        <Indicador rotulo="Bombaram" valor={String(quentes.length)} detalhe={`de ${metricas.reelsDaSemana.length} Reels`} />
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Send className="text-primary size-4" /> Próximos posts</CardTitle>
            <CardAction><Link href="/agendador" className="text-primary text-sm font-semibold">Agendador</Link></CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {proximos.map((p) => (
              <div key={p.id} className="border-l-primary border-l-2 pl-3">
                <p className="text-sm font-semibold">{p.titulo}</p>
                <p className="text-muted-foreground text-xs">
                  {diaMes(p.quando.slice(0, 10))} às {p.quando.slice(11)} · {p.plataformas.join(", ")}
                </p>
              </div>
            ))}
            <p className="text-muted-foreground text-xs">
              {semRoteiro} ideias no calendário ainda sem roteiro.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Flame className="text-destaque size-4" /> Ganchos salvos</CardTitle>
            <CardAction><Link href="/ganchos" className="text-primary text-sm font-semibold">Ver todos</Link></CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {ganchos.slice(0, 3).map((g) => (
              <div key={g.id}>
                <p className="text-sm">{g.modelo}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">{g.origem.perfil} · {g.tipo}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Newspaper className="text-primary size-4" /> Tendências com potencial</CardTitle>
            <CardAction><Link href="/tendencias" className="text-primary text-sm font-semibold">Ver</Link></CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {altas.map((t) => (
              <div key={t.id}>
                <p className="text-sm font-semibold">{t.titulo}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">Gancho: {t.ganchoSugerido}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {quentes.length ? (
        <Card className="border-destaque/40 mt-6">
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Badge variant="destaque">Bombou</Badge>
              <p className="mt-2 font-semibold">{quentes[0].titulo}</p>
              <p className="text-muted-foreground text-sm">
                {numeroCurto(quentes[0].views)} views · {quentes[0].salvamentos} salvamentos · {quentes[0].compartilhamentos} compartilhamentos
              </p>
            </div>
            <Link href="/metricas" className="text-primary inline-flex items-center gap-1 text-sm font-semibold">
              Ver métricas <ArrowRight className="size-4" />
            </Link>
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}
