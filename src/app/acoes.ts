"use server";

// Ações dos botões "Atualizar agora": jogam fora a cópia guardada e mandam a página buscar de novo.

import { refresh, updateTag } from "next/cache";

export async function atualizarMetricas() {
  updateTag("metricas");
  refresh();
}

export async function atualizarConcorrentes() {
  updateTag("concorrentes");
  refresh();
}
