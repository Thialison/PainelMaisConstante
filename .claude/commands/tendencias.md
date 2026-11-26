---
description: Busca as notícias de IA da semana nas fontes e marca o potencial de gancho
---

Atualize `dados/tendencias.json` com as notícias de IA dos últimos 7 dias.

1. Busque nas fontes listadas em `fontes` (pesquisa na web e leitura das páginas). Só entra notícia cuja página você abriu: link real, data e um resumo com as suas palavras (no máximo 2 frases, sem copiar o texto da fonte).
2. Marque o `potencial` de virar gancho para nutricionistas:
   - **Alto**: IA em nutrição, saúde, consultório, ou numa ferramenta que nutri usa (WhatsApp, Instagram, ChatGPT, Claude), ou movimento de concorrente.
   - **Médio**: IA no dia a dia de profissional autônomo (atendimento, agenda, finanças).
   - **Baixo**: o resto.
3. Escreva um `ganchoSugerido` curto, falando com a nutri.
4. Mantenha os itens dos últimos 30 dias, troque o `atualizadoEm` pela data de hoje e confira `npm run build`.
5. Me diga quantas notícias entraram e quais têm potencial Alto.
