import type { ReactNode } from "react";

/** Título de cada página: nome, uma frase do que ela mostra e as ações à direita. */
export function Cabecalho({
  titulo,
  descricao,
  acoes,
}: {
  titulo: string;
  descricao: string;
  acoes?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold">{titulo}</h1>
        <p className="text-muted-foreground mt-1 max-w-2xl text-sm">{descricao}</p>
      </div>
      {acoes ? <div className="flex flex-wrap gap-2">{acoes}</div> : null}
    </header>
  );
}

/** Número grande com rótulo e variação (para os cartões do topo). */
export function Indicador({
  rotulo,
  valor,
  variacao,
  detalhe,
}: {
  rotulo: string;
  valor: string;
  variacao?: number;
  detalhe?: string;
}) {
  return (
    <div className="bg-card rounded-xl border p-4">
      <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">{rotulo}</p>
      <p className="font-titulo mt-2 text-3xl font-semibold">{valor}</p>
      <p className="mt-1 text-xs">
        {variacao !== undefined ? (
          <span className={variacao >= 0 ? "text-primary font-semibold" : "text-destructive font-semibold"}>
            {variacao >= 0 ? "▲" : "▼"} {Math.abs(variacao)}%
          </span>
        ) : null}
        {detalhe ? <span className="text-muted-foreground"> {detalhe}</span> : null}
      </p>
    </div>
  );
}
