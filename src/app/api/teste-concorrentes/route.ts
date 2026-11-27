// Teste temporário: confere se o token consegue ler um concorrente pelo Business Discovery.
// Protegido pela senha do painel (src/proxy.ts). Sai quando o botão de concorrentes entrar.

import { connection } from "next/server";
import { buscarPerfilPublico } from "@/lib/instagram";

export async function GET() {
  await connection(); // lê na hora, não no build
  const token = process.env.INSTAGRAM_TOKEN;
  if (!token) return Response.json({ ok: false, erro: "sem INSTAGRAM_TOKEN" });
  try {
    const p = await buscarPerfilPublico(token, "dietbox.me");
    return Response.json({
      ok: true,
      usuario: p.usuario,
      seguidores: p.seguidores,
      posts: p.posts,
      recentes: p.recentes.length,
      comCurtidas: p.recentes.filter((x) => typeof x.like_count === "number").length,
      primeiro: p.recentes[0] ? { data: p.recentes[0].timestamp, curtidas: p.recentes[0].like_count } : null,
    });
  } catch (e) {
    return Response.json({ ok: false, erro: e instanceof Error ? e.message : String(e) });
  }
}
