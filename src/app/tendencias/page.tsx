import { Cabecalho } from "@/components/cabecalho";
import { ListaTendencias } from "@/components/lista-tendencias";
import { tendencias } from "@/lib/dados";
import { diaMes } from "@/lib/utils";

export default function PaginaTendencias() {
  return (
    <>
      <Cabecalho
        titulo="Tendências"
        descricao={`Notícias de IA das ${tendencias.fontes.length} fontes acompanhadas, marcadas pelo potencial de virar gancho para nutricionistas. Atualizado em ${diaMes(tendencias.atualizadoEm)}; para buscar as novas, use /tendencias no Claude Code.`}
      />
      <ListaTendencias dados={tendencias} />
    </>
  );
}
