---
description: Salva um gancho viral no banco (transcreve e transforma em modelo)
argument-hint: <link do post ou o texto do gancho>
---

Salve no banco de ganchos o gancho de: $ARGUMENTS

1. Se for um link, abra o post (navegador, se precisar) e pegue o que é dito ou escrito nos primeiros 3 segundos, o perfil, a data, as curtidas e os comentários. Se não der para ouvir o vídeo, me peça a transcrição; não invente.
2. Escreva o **modelo**: a mesma frase com as partes trocáveis entre colchetes (`[público]`, `[número]`, `[frase que todo cliente repete]`), mantendo o ritmo do original.
3. Classifique o `tipo` (Dor, Identificação, Contraste, Novidade, Lista, Erro ou Curiosidade) e o `formato`, e sugira 1 a 3 tags.
4. Adicione no **início** de `dados/ganchos.json`, no formato `Gancho` de `src/lib/tipos.ts` (id `g-<perfil>-<palavra>`, `salvoEm` com a data de hoje). Sem `exemplo`.
5. Confira que o JSON continua válido (`npm run build`) e me mostre o modelo em uma linha.
