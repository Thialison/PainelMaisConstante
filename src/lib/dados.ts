// Lê os arquivos de dados/ (JSON no repositório, preenchidos à mão ou pelos comandos do Claude Code).
// As métricas vêm do Instagram quando existe INSTAGRAM_TOKEN; sem ele, ou se a Meta falhar, do arquivo.

import { cacheLife } from "next/cache";
import { buscarMetricas } from "./instagram";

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
const metricasDoArquivo = { ...(metricasJson as Metricas), fonte: "arquivo" } as Metricas;
export const concorrentes = concorrentesJson as Concorrentes;
export const agendados = agendadosJson as PostAgendado[];
export const calendario = calendarioJson as ItemCalendario[];
export const tendencias = tendenciasJson as Tendencias;

/**
 * Métricas do @maisconstante. Guardadas por 1 hora (cacheLife "hours"); se o Instagram falhar,
 * mostra o arquivo de exemplo com o motivo e tenta de novo em poucos minutos.
 */
export async function carregarMetricas(): Promise<Metricas> {
  "use cache";
  const token = process.env.INSTAGRAM_TOKEN;
  if (!token) {
    cacheLife("hours");
    return metricasDoArquivo;
  }
  try {
    const reais = await buscarMetricas(token);
    cacheLife("hours");
    return reais;
  } catch (e) {
    cacheLife("minutes");
    const motivo = e instanceof Error ? e.message : String(e);
    return { ...metricasDoArquivo, aviso: `Não consegui ler o Instagram: ${motivo}` };
  }
}

/**
 * Um Reel "bombou" quando teve pelo menos o dobro das views da mediana dos Reels da mesma semana.
 * Mediana (e não média) para um Reel muito grande não esconder os outros.
 */
export function bombou(reel: ReelDaSemana, todos: ReelDaSemana[]): boolean {
  // Com menos de 3 Reels a mediana não diz nada (com 1 só, ele seria a própria mediana).
  if (todos.length < 3 || reel.views === 0) return false;
  const ordenadas = todos.map((r) => r.views).sort((a, b) => a - b);
  const meio = Math.floor(ordenadas.length / 2);
  const mediana =
    ordenadas.length % 2 ? ordenadas[meio] : (ordenadas[meio - 1] + ordenadas[meio]) / 2;
  return reel.views >= 2 * mediana;
}
