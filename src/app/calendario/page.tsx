import { Cabecalho } from "@/components/cabecalho";
import { CalendarioConteudo } from "@/components/calendario-conteudo";
import { calendario } from "@/lib/dados";

export default function PaginaCalendario() {
  return (
    <>
      <Cabecalho
        titulo="Calendário de conteúdo"
        descricao="Cada dia com o gancho, o ângulo e em que pé está. O /roteiro do Claude Code preenche este calendário com ganchos do banco e das tendências."
      />
      <CalendarioConteudo itens={calendario} />
    </>
  );
}
