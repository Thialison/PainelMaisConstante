import type { Metadata } from "next";
import localFont from "next/font/local";
import { BarraLateral } from "@/components/barra-lateral";
import { SCRIPT_TEMA } from "@/lib/tema";
import "./globals.css";

// Letras do +Constante servidas pelo próprio painel (sem Google Fonts), as mesmas do app.
const manrope = localFont({
  src: "./fontes/manrope-v1.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

const fraunces = localFont({
  src: "./fontes/fraunces-v1.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Painel de conteúdo · +Constante",
  description: "Ganchos, métricas, concorrentes, agenda e tendências do @maisconstante",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // "dark" é o padrão no HTML gerado; o script do <head> troca pela escolha guardada antes de pintar,
    // por isso o suppressHydrationWarning (a classe do <html> pode diferir do que o servidor mandou).
    <html
      lang="pt-BR"
      className={`dark ${manrope.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-full">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <BarraLateral />
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
