import { Cabecalho } from "@/components/cabecalho";
import { BancoDeGanchos } from "@/components/banco-de-ganchos";
import { ganchos } from "@/lib/dados";

export default function PaginaGanchos() {
  return (
    <>
      <Cabecalho
        titulo="Banco de ganchos"
        descricao="Todo gancho que funcionou, transcrito e transformado em modelo com lacunas. Para salvar um novo de um Reel, use /gancho no Claude Code com o link."
      />
      <BancoDeGanchos inicial={ganchos} />
    </>
  );
}
