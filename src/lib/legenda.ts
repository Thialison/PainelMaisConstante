import type { Plataforma } from "./tipos";

// Legenda gerada por regras, sem IA: o gancho abre, o texto explica, a chamada fecha,
// e cada plataforma recebe o tamanho e as hashtags que costuma usar.
// Quando a IA entrar (ver CLAUDE.md), só esta função muda.

const HASHTAGS = ["#nutricionista", "#nutri", "#consultorionutricional", "#nutricao", "#appdenutricao"];

const CHAMADAS: Record<Plataforma, string> = {
  Instagram: 'Comente "QUERO" que eu te mando o teste grátis do +Constante.',
  TikTok: "Link do teste grátis no perfil.",
  "YouTube Shorts": "Teste grátis: link na descrição do canal.",
  LinkedIn: "Se você é nutricionista e quer testar, me chama por mensagem.",
  Threads: "Quer testar? Me chama.",
};

export const LIMITES: Record<Plataforma, number> = {
  Instagram: 2200,
  TikTok: 2200,
  "YouTube Shorts": 100,
  LinkedIn: 3000,
  Threads: 500,
};

export function gerarLegenda(plataforma: Plataforma, gancho: string, texto: string): string {
  const g = gancho.trim();
  const t = texto.trim();
  const chamada = CHAMADAS[plataforma];

  switch (plataforma) {
    case "YouTube Shorts":
      // No Shorts a "legenda" é o título: só o gancho, até 100 caracteres, com uma hashtag.
      return `${g.slice(0, 85)} #nutricionista`.trim();
    case "LinkedIn":
      return [g, t, chamada].filter(Boolean).join("\n\n");
    case "Threads":
      return [g, t.slice(0, 300), chamada].filter(Boolean).join("\n\n").slice(0, LIMITES.Threads);
    case "TikTok":
      return [g, t, chamada, HASHTAGS.slice(0, 3).join(" ")].filter(Boolean).join("\n\n");
    default:
      return [g, t, chamada, HASHTAGS.join(" ")].filter(Boolean).join("\n\n");
  }
}
