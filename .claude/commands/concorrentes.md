---
description: Inclui, tira ou descreve os concorrentes acompanhados no painel
---

Os números dos concorrentes (seguidores, posts, ritmo e melhores posts) já vêm sozinhos do Instagram, uma vez por dia ou pelo botão "Atualizar agora" da página Concorrentes (`carregarConcorrentes` em `src/lib/dados.ts`). Este comando cuida do que a Meta não manda, em `dados/concorrentes.json`:

1. **Incluir um perfil** ($ARGUMENTS ou o que eu pedir): acrescente em `perfis` no formato `Concorrente` de `src/lib/tipos.ts`, com `perfil` (com @), `nome` e `linha` (a linha de conteúdo em uma frase, com as suas palavras, depois de olhar os posts recentes no navegador). Os números podem ficar com os de hoje; o painel troca pelos do Instagram. Só funciona com perfil profissional (comercial ou criador de conteúdo).
2. **Tirar um perfil**: remova de `perfis`.
3. **Revisar as linhas de conteúdo**: abra os posts recentes de cada perfil e atualize `linha` se o foco mudou.
4. Se o Instagram estiver fora do ar para o painel, atualize também os números à mão e `coletadoEm`, que servem de reserva.
5. Confira `npm run build` e me diga o que mudou.
