import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 12400 → "12,4 mil"; 1250000 → "1,3 mi". */
export function numeroCurto(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  if (n >= 100_000) return `${Math.round(n / 1000)} mil`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")} mil`;
  return String(n);
}

/** "2026-11-24" → "24/11". */
export function diaMes(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

/** Variação em % entre dois números, com sinal. */
/** Variação em %; sem número quando a base é zero (de 0 para algo não tem porcentagem). */
export function variacao(atual: number, anterior: number): number | undefined {
  if (!anterior) return undefined;
  return Math.round(((atual - anterior) / anterior) * 100);
}
