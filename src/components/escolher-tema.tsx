"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { aplicarTema, CHAVE_TEMA, TEMA_PADRAO, type Tema } from "@/lib/tema";
import { cn } from "@/lib/utils";

const EVENTO = "painel:tema";

const OPCOES: { tema: Tema; nome: string; icone: typeof Sun }[] = [
  { tema: "claro", nome: "Claro", icone: Sun },
  { tema: "escuro", nome: "Escuro", icone: Moon },
  { tema: "sistema", nome: "Sistema", icone: Monitor },
];

function lerTema(): Tema {
  try {
    const t = localStorage.getItem(CHAVE_TEMA);
    return t === "claro" || t === "escuro" || t === "sistema" ? t : TEMA_PADRAO;
  } catch {
    return TEMA_PADRAO;
  }
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Três botões (Claro, Escuro, Sistema). No build não há escolha, então nenhum aparece marcado até abrir. */
export function EscolherTema({ className }: { className?: string }) {
  const tema = useSyncExternalStore(assinar, lerTema, () => null);

  // Em "Sistema", acompanha quando o aparelho muda de claro para escuro (ex.: à noite).
  useEffect(() => {
    if (tema !== "sistema") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const mudar = () => aplicarTema("sistema");
    mq.addEventListener("change", mudar);
    return () => mq.removeEventListener("change", mudar);
  }, [tema]);

  function escolher(novo: Tema) {
    try {
      localStorage.setItem(CHAVE_TEMA, novo);
    } catch {
      // sem armazenamento: vale até fechar a página
    }
    aplicarTema(novo);
    window.dispatchEvent(new Event(EVENTO));
  }

  return (
    <div role="radiogroup" aria-label="Tema" className={cn("bg-muted flex rounded-lg p-1", className)}>
      {OPCOES.map(({ tema: t, nome, icone: Icone }) => (
        <button
          key={t}
          role="radio"
          aria-checked={tema === t}
          onClick={() => escolher(t)}
          title={nome}
          className={cn(
            "flex flex-1 items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-xs font-semibold transition-colors",
            tema === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icone className="size-3.5" />
          <span className="hidden sm:inline lg:inline">{nome}</span>
        </button>
      ))}
    </div>
  );
}
