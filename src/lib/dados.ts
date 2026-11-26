// Lê os arquivos de dados/. Hoje são arquivos JSON no repositório (preenchidos à mão ou pelos
// comandos do Claude Code); quando entrar a ligação com o Instagram, só este arquivo muda.

import ganchosJson from "../../dados/ganchos.json";
import metricasJson from "../../dados/metricas.json";
import concorrentesJson from "../../dados/concorrentes.json";
import agendadosJson from "../../dados/agendados.json";
import calendarioJson from "../../dados/calendario.json";
import tendenciasJson from "../../dados/tendencias.json";
import type {
  Concorrentes,
  Gancho,
  ItemCalendario,
  Metricas,
  PostAgendado,
  ReelDaSemana,
  Tendencias,
} from "./tipos";

export const ganchos = ganchosJson as Gancho[];
export const metricas = metricasJson as Metricas;
export const concorrentes = concorrentesJson as Concorrentes;
export const agendados = agendadosJson as PostAgendado[];
export const calendario = calendarioJson as ItemCalendario[];
export const tendencias = tendenciasJson as Tendencias;

/**
 * Um Reel "bombou" quando teve pelo menos o dobro das views da mediana dos Reels da mesma semana.
 * Mediana (e não média) para um Reel muito grande não esconder os outros.
 */
export function bombou(reel: ReelDaSemana, todos: ReelDaSemana[]): boolean {
  const ordenadas = todos.map((r) => r.views).sort((a, b) => a - b);
  const meio = Math.floor(ordenadas.length / 2);
  const mediana =
    ordenadas.length % 2 ? ordenadas[meio] : (ordenadas[meio - 1] + ordenadas[meio]) / 2;
  return reel.views >= 2 * mediana;
}
