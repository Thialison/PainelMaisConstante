import { createHash, timingSafeEqual } from "node:crypto";

// Senha do painel: o navegador pede usuário e senha (autenticação básica do HTTP).
// O usuário pode ser qualquer um; só a senha é conferida, contra a variável PAINEL_SENHA.

export type Resultado = "liberado" | "pedir-senha" | "sem-senha-configurada";

/** Compara em tempo constante (o resumo SHA-256 deixa os dois lados do mesmo tamanho). */
function iguais(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Lê a senha do cabeçalho "Authorization: Basic <base64 de usuario:senha>". */
export function senhaDoCabecalho(cabecalho: string | null): string | null {
  if (!cabecalho?.startsWith("Basic ")) return null;
  try {
    const texto = Buffer.from(cabecalho.slice(6), "base64").toString("utf8");
    const doisPontos = texto.indexOf(":");
    return doisPontos < 0 ? null : texto.slice(doisPontos + 1);
  } catch {
    return null;
  }
}

export function conferir(cabecalho: string | null, senhaCerta: string | undefined): Resultado {
  if (!senhaCerta) return "sem-senha-configurada";
  const digitada = senhaDoCabecalho(cabecalho);
  return digitada !== null && iguais(digitada, senhaCerta) ? "liberado" : "pedir-senha";
}
