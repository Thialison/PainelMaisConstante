// Tema do painel: Claro, Escuro ou Sistema (segue o celular ou o computador).
// A escolha fica no navegador; sem escolha, o painel abre no Escuro.

export type Tema = "claro" | "escuro" | "sistema";

export const CHAVE_TEMA = "painel:tema";
export const TEMA_PADRAO: Tema = "escuro";

/**
 * Roda no <head> antes da primeira pintura (layout.tsx), para a página já abrir com a cor certa,
 * sem piscar. Mesma regra de aplicarTema, escrita em JavaScript puro.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE_TEMA}")||"${TEMA_PADRAO}";var e=t==="escuro"||(t==="sistema"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",e)}catch(_){document.documentElement.classList.add("dark")}})()`;

export function escuroPara(tema: Tema): boolean {
  if (tema === "sistema") return window.matchMedia("(prefers-color-scheme: dark)").matches;
  return tema === "escuro";
}

export function aplicarTema(tema: Tema) {
  document.documentElement.classList.toggle("dark", escuroPara(tema));
}
