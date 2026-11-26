"use client";

import { useMemo, useSyncExternalStore } from "react";

type Guardado<T> = { mudados: T[]; removidos: string[] };

const EVENTO = "painel:salvo";

function juntar<T extends { id: string }>(inicial: T[], texto: string | null): T[] {
  if (!texto) return inicial;
  try {
    const g = JSON.parse(texto) as Guardado<T>;
    const mudados = new Map(g.mudados.map((i) => [i.id, i]));
    const removidos = new Set(g.removidos);
    const doArquivo = inicial.filter((i) => !removidos.has(i.id)).map((i) => mudados.get(i.id) ?? i);
    const ids = new Set(inicial.map((i) => i.id));
    const novos = g.mudados.filter((i) => !ids.has(i.id));
    return [...novos, ...doArquivo];
  } catch {
    return inicial;
  }
}

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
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

/**
 * Lista que começa com os dados do arquivo e guarda no navegador o que foi adicionado, mudado ou tirado.
 * O que fica no navegador vale só neste aparelho; para virar dado de verdade, vai para dados/ (ver CLAUDE.md).
 */
export function useSalvo<T extends { id: string }>(nome: string, inicial: T[]) {
  const chave = `painel:${nome}`;
  const texto = useSyncExternalStore(assinar, () => ler(chave), () => null);
  const itens = useMemo(() => juntar(inicial, texto), [inicial, texto]);

  function salvar(proximos: T[]) {
    const doArquivo = new Map(inicial.map((i) => [i.id, JSON.stringify(i)]));
    const ids = new Set(proximos.map((i) => i.id));
    const guardado: Guardado<T> = {
      mudados: proximos.filter((i) => doArquivo.get(i.id) !== JSON.stringify(i)),
      removidos: inicial.filter((i) => !ids.has(i.id)).map((i) => i.id),
    };
    try {
      localStorage.setItem(chave, JSON.stringify(guardado));
    } catch {
      // sem armazenamento: nada fica guardado
    }
    window.dispatchEvent(new Event(EVENTO));
  }

  return { itens, salvar };
}
