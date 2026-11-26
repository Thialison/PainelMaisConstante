import { Cabecalho } from "@/components/cabecalho";
import { Agendador } from "@/components/agendador";
import { agendados } from "@/lib/dados";

export default function PaginaAgendador() {
  return (
    <>
      <Cabecalho
        titulo="Agendador"
        descricao="Escreva uma vez, escolha as plataformas e a legenda de cada uma sai pronta. Por enquanto o post fica na fila; a publicação automática entra quando as contas forem ligadas."
      />
      <Agendador inicial={agendados} />
    </>
  );
}
