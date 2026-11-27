// Busca as métricas reais do @maisconstante na API do Instagram (Meta).
// O token fica só na variável de ambiente INSTAGRAM_TOKEN (Vercel e .env.local); nunca no código.
// Roda só no servidor: o token não vai para o navegador.

import "server-only";
import type { Concorrente, Metricas, ReelDaSemana, SemanaMetricas } from "./tipos";

const VERSAO = "v25.0";
const SEMANAS = 8;
/** São Paulo está sem horário de verão desde 2019: sempre UTC-3. */
const FUSO = "-03:00";
const DIA = 86_400_000;
/** ID da conta do @maisconstante na API (não é segredo; aparece em Meta for Developers › Gerar tokens de acesso). */
const ID_MAISCONSTANTE = "17841411895537417";

type ErroMeta = { error?: { message?: string; code?: number } };

export class ErroInstagram extends Error {}

/** Token de usuário do Instagram começa com "IG" e usa graph.instagram.com; os outros, graph.facebook.com. */
export function hostsPara(token: string): string[] {
  const instagram = "https://graph.instagram.com";
  const facebook = "https://graph.facebook.com";
  return token.startsWith("IG") ? [instagram, facebook] : [facebook, instagram];
}

async function pedir<T>(host: string, caminho: string, token: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${host}/${VERSAO}/${caminho}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  // O token vai no cabeçalho, não na URL, para não aparecer em registros de acesso.
  const resposta = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const corpo = (await resposta.json().catch(() => ({}))) as T & ErroMeta;
  if (!resposta.ok || corpo.error) {
    const msg = corpo.error?.message ?? `resposta ${resposta.status}`;
    throw new ErroInstagram(msg.slice(0, 200));
  }
  return corpo;
}

// ---------- Datas (semanas de segunda a domingo, no horário de São Paulo) ----------

/** Dia de hoje (AAAA-MM-DD) em São Paulo. */
export function hojeSP(agora: number): string {
  return new Date(agora - 3 * 3_600_000).toISOString().slice(0, 10);
}

/** Segunda-feira (AAAA-MM-DD) da semana do dia dado. */
export function segundaDe(dia: string): string {
  const d = new Date(`${dia}T00:00:00Z`);
  const voltar = (d.getUTCDay() + 6) % 7; // segunda = 0
  return new Date(d.getTime() - voltar * DIA).toISOString().slice(0, 10);
}

function inicioEmSegundos(dia: string): number {
  return Math.floor(Date.parse(`${dia}T00:00:00${FUSO}`) / 1000);
}

/** As últimas `quantas` semanas, da mais antiga à atual, com início e fim em segundos (a atual termina agora). */
export function semanasAte(agora: number, quantas = SEMANAS): { semana: string; since: number; until: number }[] {
  const atual = segundaDe(hojeSP(agora));
  const lista = [];
  for (let i = quantas - 1; i >= 0; i--) {
    const semana = new Date(Date.parse(`${atual}T00:00:00Z`) - i * 7 * DIA).toISOString().slice(0, 10);
    const since = inicioEmSegundos(semana);
    const until = Math.min(since + 7 * 86_400, Math.floor(agora / 1000));
    lista.push({ semana, since, until });
  }
  return lista;
}

// ---------- Leitura das respostas ----------

type ValorInsight = {
  name: string;
  total_value?: {
    value?: number;
    breakdowns?: { results?: { dimension_values?: string[]; value?: number }[] }[];
  };
  values?: { value?: number }[];
};

/** Valor de uma medida: `total_value.value` (conta) ou `values[0].value` (post). */
export function valorDe(dados: ValorInsight[], nome: string): number | undefined {
  const item = dados.find((d) => d.name === nome);
  if (!item) return undefined;
  if (typeof item.total_value?.value === "number") return item.total_value.value;
  const v = item.values?.[0]?.value;
  return typeof v === "number" ? v : undefined;
}

/** Quantos passaram a seguir, na medida follows_and_unfollows com breakdown follow_type. */
export function novosSeguidoresDe(dados: ValorInsight[]): number | undefined {
  const item = dados.find((d) => d.name === "follows_and_unfollows");
  const resultados = item?.total_value?.breakdowns?.[0]?.results;
  if (!resultados) return undefined;
  const seguiu = resultados.find((r) => r.dimension_values?.[0] === "FOLLOWER");
  return seguiu?.value ?? 0;
}

/** Primeira linha da legenda, curta, para servir de título do Reel. */
export function tituloDaLegenda(legenda: string | undefined, semLegenda = "Reel sem legenda"): string {
  const linha = (legenda ?? "").split("\n").map((l) => l.trim()).find(Boolean) ?? "";
  if (!linha) return semLegenda;
  return linha.length > 70 ? `${linha.slice(0, 67).trimEnd()}…` : linha;
}

// ---------- Busca ----------

type Conta = { host: string; id: string; usuario: string; seguidores: number };

async function encontrarConta(token: string): Promise<Conta> {
  const erros: string[] = [];
  for (const host of hostsPara(token)) {
    try {
      if (host.includes("instagram")) {
        const eu = await pedir<{ id: string; user_id?: string; username: string; followers_count?: number }>(
          host, "me", token, { fields: "user_id,username,followers_count" },
        );
        return { host, id: eu.user_id ?? eu.id, usuario: eu.username, seguidores: eu.followers_count ?? 0 };
      }
      // graph.facebook.com: o token não vê Páginas, então o ID da conta vem de INSTAGRAM_ID ou é o do @maisconstante.
      const id = process.env.INSTAGRAM_ID || ID_MAISCONSTANTE;
      const conta = await pedir<{ username: string; followers_count?: number }>(host, id, token, {
        fields: "username,followers_count",
      });
      return { host, id, usuario: conta.username, seguidores: conta.followers_count ?? 0 };
    } catch (e) {
      erros.push(e instanceof Error ? e.message : String(e));
    }
  }
  throw new ErroInstagram(erros[0] ?? "não consegui achar a conta");
}

type Faltou = Set<string>;

/** Pede várias medidas juntas; se a Meta recusar, tenta uma por uma e anota as que faltaram. */
async function medidas(
  conta: Conta, token: string, nomes: string[], params: Record<string, string>, faltou: Faltou,
): Promise<ValorInsight[]> {
  try {
    const r = await pedir<{ data: ValorInsight[] }>(conta.host, `${conta.id}/insights`, token, { ...params, metric: nomes.join(",") });
    return r.data;
  } catch {
    const partes = await Promise.all(
      nomes.map(async (nome) => {
        try {
          const r = await pedir<{ data: ValorInsight[] }>(conta.host, `${conta.id}/insights`, token, { ...params, metric: nome });
          return r.data;
        } catch {
          faltou.add(nome);
          return [];
        }
      }),
    );
    return partes.flat();
  }
}

async function semanaDaConta(
  conta: Conta, token: string, s: { semana: string; since: number; until: number }, faltou: Faltou,
): Promise<SemanaMetricas> {
  const base = { period: "day", metric_type: "total_value", since: String(s.since), until: String(s.until) };
  const [principais, seguidores] = await Promise.all([
    medidas(conta, token, ["views", "reach", "saves"], base, faltou),
    medidas(conta, token, ["follows_and_unfollows"], { ...base, breakdown: "follow_type" }, faltou),
  ]);
  return {
    semana: s.semana,
    views: valorDe(principais, "views") ?? 0,
    alcance: valorDe(principais, "reach") ?? 0,
    salvamentos: valorDe(principais, "saves") ?? 0,
    novosSeguidores: novosSeguidoresDe(seguidores) ?? 0,
  };
}

type Post = { id: string; caption?: string; media_product_type?: string; timestamp: string; permalink?: string };

async function reelsRecentes(conta: Conta, token: string, agora: number, faltou: Faltou) {
  const lista = await pedir<{ data: Post[] }>(conta.host, `${conta.id}/media`, token, {
    fields: "id,caption,media_product_type,timestamp,permalink",
    limit: "40",
  });
  const reels = lista.data.filter((p) => p.media_product_type === "REELS");
  const semana = reels.filter((p) => agora - Date.parse(p.timestamp) <= 7 * DIA);
  const escolhidos = semana.length ? semana : reels.slice(0, 5);
  const periodo = semana.length ? "Reels dos últimos 7 dias" : "Nenhum Reel nos últimos 7 dias; estes são os 5 mais recentes";

  const comNumeros = await Promise.all(
    escolhidos.map(async (p): Promise<ReelDaSemana> => {
      let dados: ValorInsight[] = [];
      try {
        dados = (await pedir<{ data: ValorInsight[] }>(conta.host, `${p.id}/insights`, token, { metric: "views,saved,shares" })).data;
      } catch {
        faltou.add("números dos Reels");
      }
      return {
        id: p.id,
        titulo: tituloDaLegenda(p.caption),
        data: hojeSP(Date.parse(p.timestamp)),
        views: valorDe(dados, "views") ?? 0,
        salvamentos: valorDe(dados, "saved") ?? 0,
        compartilhamentos: valorDe(dados, "shares") ?? 0,
        link: p.permalink,
      };
    }),
  );
  return { reels: comNumeros, periodo };
}

/** Monta as métricas no mesmo formato de dados/metricas.json. Lança ErroInstagram se não der. */
export async function buscarMetricas(token: string, agora = Date.now()): Promise<Metricas> {
  const conta = await encontrarConta(token);
  const faltou: Faltou = new Set();
  const [semanas, { reels, periodo }] = await Promise.all([
    Promise.all(semanasAte(agora).map((s) => semanaDaConta(conta, token, s, faltou))),
    reelsRecentes(conta, token, agora, faltou),
  ]);
  return {
    perfil: `@${conta.usuario}`,
    exemplo: false,
    fonte: "instagram",
    atualizadoEm: new Date(agora).toISOString(),
    seguidores: conta.seguidores,
    semanas,
    reelsDaSemana: reels,
    reelsPeriodo: periodo,
    aviso: faltou.size ? `O Instagram não mandou: ${[...faltou].join(", ")}. Esses números aparecem como 0.` : undefined,
  };
}

// ---------- Concorrentes (Business Discovery) ----------
// Lê dados públicos de outro perfil profissional pela conta do @maisconstante. Só existe em graph.facebook.com.

type PostPublico = {
  caption?: string;
  like_count?: number;
  comments_count?: number;
  timestamp: string;
  permalink: string;
  media_type?: string;
  media_product_type?: string;
};

export type PerfilPublico = {
  usuario: string;
  nome?: string;
  seguidores: number;
  posts: number;
  recentes: PostPublico[];
};

/** Ritmo de postagem em palavras, a partir das datas dos posts recentes (últimas 4 semanas). */
export function ritmoDe(datas: string[], agora: number, listaCheia = false): string {
  const dentro = datas.filter((d) => agora - Date.parse(d) <= 28 * DIA);
  const n = dentro.length;
  if (n === 0) return "nenhum post nas últimas 4 semanas";
  // Se a lista veio cheia e toda dentro das 4 semanas, mede pelo período que ela cobre.
  let semanas = 4;
  if (listaCheia && n === datas.length) {
    const maisAntigo = Math.min(...dentro.map((d) => Date.parse(d)));
    semanas = Math.max((agora - maisAntigo) / (7 * DIA), 1 / 7);
  }
  const porSemana = n / semanas;
  if (porSemana >= 6.5) return "cerca de 1 por dia ou mais";
  if (porSemana >= 1) return `cerca de ${Math.round(porSemana)} por semana`;
  const intervalo = Math.round(semanas / n);
  return intervalo <= 1 ? "cerca de 1 por semana" : `cerca de 1 a cada ${intervalo} semanas`;
}

export function formatoDe(p: PostPublico): "Reel" | "Carrossel" | "Foto" {
  if (p.media_product_type === "REELS") return "Reel";
  if (p.media_type === "CAROUSEL_ALBUM") return "Carrossel";
  return "Foto";
}

export async function buscarPerfilPublico(token: string, usuario: string): Promise<PerfilPublico> {
  const id = process.env.INSTAGRAM_ID || ID_MAISCONSTANTE;
  const campos =
    `business_discovery.username(${usuario}){username,name,followers_count,media_count,` +
    `media.limit(25){caption,like_count,comments_count,timestamp,permalink,media_type,media_product_type}}`;
  const r = await pedir<{
    business_discovery?: {
      username: string;
      name?: string;
      followers_count?: number;
      media_count?: number;
      media?: { data: PostPublico[] };
    };
  }>("https://graph.facebook.com", id, token, { fields: campos });
  const bd = r.business_discovery;
  if (!bd) throw new ErroInstagram(`o Instagram não mandou dados de @${usuario}`);
  return {
    usuario: bd.username,
    nome: bd.name,
    seguidores: bd.followers_count ?? 0,
    posts: bd.media_count ?? 0,
    recentes: bd.media?.data ?? [],
  };
}

/** Junta o que a Meta mandou com o que só existe no arquivo (nome e linha de conteúdo). */
export function concorrenteDoInstagram(arquivo: Concorrente, pub: PerfilPublico, agora: number): Concorrente {
  const melhores = [...pub.recentes]
    .sort((a, b) => (b.like_count ?? 0) - (a.like_count ?? 0) || (b.comments_count ?? 0) - (a.comments_count ?? 0))
    .slice(0, 3)
    .map((p) => ({
      link: p.permalink,
      data: hojeSP(Date.parse(p.timestamp)),
      formato: formatoDe(p),
      resumo: tituloDaLegenda(p.caption, "Post sem legenda"),
      curtidas: p.like_count ?? 0,
      comentarios: p.comments_count ?? 0,
    }));
  return {
    ...arquivo,
    seguidores: pub.seguidores,
    posts: pub.posts,
    ritmo: ritmoDe(pub.recentes.map((p) => p.timestamp), agora, pub.recentes.length >= 25),
    melhores,
  };
}
