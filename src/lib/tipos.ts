// Formatos dos arquivos em dados/. Os comandos do Claude Code (.claude/commands/) gravam nesses formatos.

export type TipoGancho = "Dor" | "Identificação" | "Contraste" | "Novidade" | "Lista" | "Erro" | "Curiosidade";

export type Gancho = {
  id: string;
  /** Dia em que foi salvo (AAAA-MM-DD). */
  salvoEm: string;
  /** Texto do gancho como foi falado ou escrito no original. */
  transcricao: string;
  /** O mesmo gancho com lacunas entre colchetes, pronto para reaproveitar. */
  modelo: string;
  tipo: TipoGancho;
  formato: "Reel" | "Carrossel" | "Foto";
  origem: {
    perfil: string;
    link?: string;
    /** Data do post original (AAAA-MM-DD). */
    data?: string;
    curtidas?: number;
    comentarios?: number;
    views?: number;
  };
  tags: string[];
  /** true quando é um exemplo inventado, não um post real. */
  exemplo?: boolean;
};

export type SemanaMetricas = {
  /** Segunda-feira da semana (AAAA-MM-DD). */
  semana: string;
  views: number;
  salvamentos: number;
  novosSeguidores: number;
  alcance: number;
};

export type ReelDaSemana = {
  id: string;
  titulo: string;
  data: string;
  views: number;
  salvamentos: number;
  compartilhamentos: number;
  /** O Instagram não informa seguidores por Reel; fica vazio nos dados reais. */
  novosSeguidores?: number;
  link?: string;
};

export type Metricas = {
  perfil: string;
  exemplo: boolean;
  /** "instagram" quando os números vieram da API; senão, do arquivo dados/metricas.json. */
  fonte?: "instagram" | "arquivo";
  /** Por que não deu para ler o Instagram, ou o que faltou na resposta dele. */
  aviso?: string;
  /** Dia (AAAA-MM-DD) ou data e hora (ISO) da última leitura. */
  atualizadoEm: string;
  seguidores: number;
  semanas: SemanaMetricas[];
  reelsDaSemana: ReelDaSemana[];
  /** Que Reels estão na tabela (ex.: "Reels dos últimos 7 dias"). */
  reelsPeriodo?: string;
};

export type ReelConcorrente = {
  link: string;
  data: string;
  formato: "Reel" | "Carrossel" | "Foto";
  resumo: string;
  curtidas: number;
  comentarios: number;
};

export type Concorrente = {
  perfil: string;
  nome: string;
  seguidores: number;
  posts: number;
  ritmo: string;
  linha: string;
  melhores: ReelConcorrente[];
};

export type Concorrentes = {
  /** Dia da coleta (AAAA-MM-DD). */
  coletadoEm: string;
  /** Data e hora (ISO) da leitura no Instagram, quando veio de lá. */
  atualizadoEm?: string;
  /** "instagram" quando veio da API (Business Discovery); senão, do arquivo dados/concorrentes.json. */
  fonte?: "instagram" | "arquivo";
  /** Por que um ou todos os perfis não vieram do Instagram. */
  aviso?: string;
  como: string;
  perfis: Concorrente[];
};

export type Plataforma = "Instagram" | "TikTok" | "YouTube Shorts" | "LinkedIn" | "Threads";

export type PostAgendado = {
  id: string;
  quando: string; // AAAA-MM-DDTHH:mm
  plataformas: Plataforma[];
  titulo: string;
  legenda: string;
  status: "Agendado" | "Rascunho" | "Publicado";
};

export type StatusRoteiro = "Ideia" | "Roteiro" | "Gravado" | "Agendado" | "Publicado";

export type ItemCalendario = {
  id: string;
  data: string;
  formato: "Reel" | "Carrossel" | "Stories" | "Live";
  gancho: string;
  angulo: string;
  status: StatusRoteiro;
  plataformas: Plataforma[];
  /** Quem criou: "/roteiro" quando veio do comando do Claude Code. */
  origem?: string;
};

export type Potencial = "Alto" | "Médio" | "Baixo";

export type Tendencia = {
  id: string;
  data: string;
  titulo: string;
  resumo: string;
  fonte: string;
  link?: string;
  potencial: Potencial;
  ganchoSugerido: string;
};

export type Tendencias = {
  atualizadoEm: string;
  fontes: { nome: string; link: string }[];
  itens: Tendencia[];
};
