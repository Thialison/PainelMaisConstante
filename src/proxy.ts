import { NextResponse, type NextRequest } from "next/server";
import { conferir } from "@/lib/senha";

// Todo o painel pede senha antes de abrir (ver CLAUDE.md, decisão 14).
// No computador de quem programa (npm run dev) sem PAINEL_SENHA, abre direto.

export function proxy(request: NextRequest) {
  const senha = process.env.PAINEL_SENHA;

  if (!senha && process.env.NODE_ENV !== "production") return NextResponse.next();

  const resultado = conferir(request.headers.get("authorization"), senha);
  if (resultado === "liberado") return NextResponse.next();

  if (resultado === "sem-senha-configurada") {
    // Publicado sem senha: fica fechado até alguém criar a PAINEL_SENHA na Vercel.
    return new NextResponse(
      "Painel fechado: falta configurar a senha (variável PAINEL_SENHA na Vercel).",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } }
    );
  }

  return new NextResponse("Senha necessária para abrir o painel do @maisconstante.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Painel @maisconstante", charset="UTF-8"',
      "content-type": "text/plain; charset=utf-8",
    },
  });
}

export const config = {
  // Tudo, menos os arquivos internos do Next.js (o navegador já manda a senha para eles depois do login).
  matcher: ["/((?!_next/static|_next/image).*)"],
};
