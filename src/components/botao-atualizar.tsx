"use client";

import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Botão que roda uma ação do servidor e mostra "Atualizando…" enquanto ela não termina. */
export function BotaoAtualizar({ acao, rotulo = "Atualizar agora" }: { acao: () => Promise<void>; rotulo?: string }) {
  const [pendente, iniciar] = useTransition();
  return (
    <Button variant="outline" size="sm" disabled={pendente} onClick={() => iniciar(() => acao())}>
      <RefreshCw className={cn("size-4", pendente && "animate-spin")} />
      {pendente ? "Atualizando…" : rotulo}
    </Button>
  );
}
