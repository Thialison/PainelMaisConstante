"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  Flame,
  House,
  Newspaper,
  Send,
  Users,
} from "lucide-react";
import { EscolherTema } from "@/components/escolher-tema";
import { cn } from "@/lib/utils";

export const PAGINAS = [
  { href: "/", nome: "Visão geral", icone: House },
  { href: "/ganchos", nome: "Banco de ganchos", icone: Flame },
  { href: "/metricas", nome: "Métricas", icone: BarChart3 },
  { href: "/concorrentes", nome: "Concorrentes", icone: Users },
  { href: "/agendador", nome: "Agendador", icone: Send },
  { href: "/calendario", nome: "Calendário", icone: CalendarDays },
  { href: "/tendencias", nome: "Tendências", icone: Newspaper },
] as const;

export function BarraLateral() {
  const caminho = usePathname();

  return (
    <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border sticky top-0 z-30 flex shrink-0 flex-col border-b lg:h-screen lg:w-64 lg:border-r lg:border-b-0">
      <div className="flex items-center gap-3 px-4 py-4 lg:px-5 lg:py-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/trevo.svg" alt="" className="size-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <a
            href="https://www.instagram.com/maisconstante/"
            target="_blank"
            rel="noreferrer"
            className="text-foreground block truncate font-semibold hover:text-primary"
          >
            @maisconstante
          </a>
          <p className="text-muted-foreground truncate text-xs">Painel de conteúdo</p>
        </div>
        {/* No celular o tema fica no topo; no computador, no pé da barra. */}
        <EscolherTema className="lg:hidden" />
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
        {PAGINAS.map(({ href, nome, icone: Icone }) => {
          const ativa = href === "/" ? caminho === "/" : caminho.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                ativa
                  ? "bg-primary/15 text-primary"
                  : "text-sidebar-foreground/80 hover:bg-accent hover:text-foreground"
              )}
            >
              <Icone className="size-4" />
              {nome}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden space-y-3 px-5 py-5 lg:block">
        <EscolherTema />
        <div className="bg-muted rounded-lg p-3 text-xs leading-relaxed">
          <p className="text-foreground font-semibold">De onde vêm os dados</p>
          <p className="text-muted-foreground mt-1">
            Métricas: do Instagram, a cada hora. O resto fica em <code className="text-primary">dados/</code>, e os
            comandos do Claude Code (/gancho, /roteiro, /tendencias) atualizam esses arquivos.
          </p>
        </div>
      </div>
    </aside>
  );
}
