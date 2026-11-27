# Painel de conteúdo do +Constante

Painel interno do perfil **@maisconstante** (Instagram do +Constante, software para nutricionistas): ganchos, métricas, concorrentes, agendamento, calendário e tendências. Só a equipe do +Constante usa; não é o app das nutris (esse fica no repositório Thialison/ThiVita).

@AGENTS.md

## Como trabalhar comigo

- Tudo em **português**: conversa, textos da tela, commits e comentários no código.
- Textos curtos e diretos, sem jargão.
- Mudança visual: mostrar capturas da tela antes de publicar.
- Nunca colocar chaves ou senhas no código. Quando as integrações entrarem, elas ficam em variáveis de ambiente (`.env.local`, que não vai para o Git, e nas variáveis da Vercel).

## Tecnologias

- **Next.js 16** (App Router, Turbopack) com **Cache Components** e **Partial Prefetching** ligados no `next.config.ts`. Esta versão muda coisas que a gente conhece de versões antigas: antes de mexer, ler o guia em `node_modules/next/dist/docs/`.
- **React 19** e **TypeScript**.
- **Tailwind CSS 4** (configuração no próprio `src/app/globals.css`, sem `tailwind.config`).
- **shadcn/ui** (estilo new-york, `components.json`) sobre **Radix UI** (pacote `radix-ui`), ícones **lucide-react**, animações **tw-animate-css**.
- **Recharts** nos gráficos de Métricas.
- Letras **Fraunces** (títulos) e **Manrope** (texto) servidas pelo próprio painel com `next/font/local` (`src/app/fontes/`, licença OFL em `LICENCAS.txt`), as mesmas do app.

```bash
npm run dev     # http://localhost:3000
npm run build   # confere tipos e gera as páginas
npm run lint
```

Se uma mudança no `globals.css` não aparecer depois do build, apagar a pasta `.next` e rodar `npm run build` de novo (o cache do Turbopack já guardou o CSS antigo uma vez).

## Onde fica cada coisa

| Caminho | O que é |
| --- | --- |
| `src/app/<página>/page.tsx` | As páginas: `/` Visão geral, `/ganchos`, `/metricas`, `/concorrentes`, `/agendador`, `/calendario`, `/tendencias` |
| `src/components/barra-lateral.tsx` | Barra lateral com @maisconstante no topo e a lista de páginas (`PAGINAS`) |
| `src/components/ui/` | Componentes do shadcn/ui |
| `src/components/*.tsx` | Partes interativas de cada página (banco de ganchos, agendador, calendário, tendências, gráfico) |
| `src/lib/tipos.ts` | Formato de cada arquivo de `dados/` |
| `src/lib/dados.ts` | Lê os arquivos de `dados/`, `carregarMetricas` (Instagram ou arquivo) e a regra do "bombou" |
| `src/lib/instagram.ts` | Busca as métricas e os concorrentes na API do Instagram (só no servidor) |
| `src/app/acoes.ts` + `src/components/botao-atualizar.tsx` | Botões "Atualizar agora" de Métricas e Concorrentes |
| `src/lib/legenda.ts` | Gera a legenda de cada plataforma |
| `src/lib/use-salvo.ts` | Guarda no navegador o que foi criado ou tirado na tela |
| `dados/*.json` | Os dados do painel |
| `.claude/commands/` | Comandos do Claude Code: `/gancho`, `/roteiro`, `/tendencias`, `/concorrentes` |

## Decisões tomadas

1. **Marca: +Constante, não a do modelo original.** O pedido veio de um texto pronto de outra criadora (@eu.ilka); foi adaptado para o @maisconstante, com ganchos, concorrentes e tendências do mercado de software para nutricionistas.
2. **Modo claro e escuro, com o escuro como padrão.** Botões Claro, Escuro e Sistema (segue o aparelho) no pé da barra lateral no computador e no topo no celular (`src/components/escolher-tema.tsx`). A escolha fica no navegador (`painel:tema`). As cores do claro ficam em `:root` e as do escuro em `.dark` (`globals.css`). Um script no `<head>` (`SCRIPT_TEMA` em `src/lib/tema.ts`) põe ou tira a classe `dark` do `<html>` antes da primeira pintura, para não piscar, como manda o guia "Preventing Flash" do Next.js; por isso o `<html>` tem `suppressHydrationWarning`. Cor nova: criar nos dois blocos e usar só pelas variáveis (`bg-primary`, `text-muted-foreground`), nunca hex no componente.
3. **Cores do trevo.** Escuro: `--primary` é o verde do trevo (`#5E9A5C` do app, clareado para `#6FAE6C` para ler bem no fundo escuro), `--destaque` é o laranja do "+" (`#E8743A`) e o fundo é verde quase preto (`#0B1410`). Claro: `--primary` é o verde-escuro da marca (`#1F5A36`), `--destaque` é o laranja escurecido (`#B8501A`, para o texto ter contraste no branco) e o fundo é o mesmo degradê do +Constante na web (formato de sistema da Nutri no `app.css` do ThiVita: creme `#FBF8F0` no alto à esquerda até um verde leve da marca embaixo à direita), com a barra lateral branca como o menu do app. No escuro, o mesmo degradê em verdes escuros. O degradê fica em `--fundo` nos dois blocos e é aplicado no `body`, fixo ao rolar. O laranja serve só para o que bombou, potencial alto e chamadas. Nos gráficos, a semana atual fica na cor principal e as anteriores apagadas (`--chart-5`), e só a barra da semana atual leva o número em cima.
4. **Dados em arquivos JSON no repositório (`dados/`), não num banco.** Começa simples, dá para revisar cada mudança no Git e os comandos do Claude Code conseguem escrever neles. Quando as integrações entrarem, só `src/lib/dados.ts` muda.
5. **Dados de exemplo marcados.** `dados/metricas.json` é de exemplo (`"exemplo": true`) e só aparece quando o Instagram não responde, com aviso na tela. Concorrentes (números de reserva), ganchos com perfil e tendências são reais, da pesquisa de mercado de 24/11/2026, com link para a fonte; os 3 ganchos sem perfil têm a etiqueta "exemplo". Nunca inventar notícia, número ou post de outra pessoa.
6. **"Bombou" = pelo menos o dobro das views da mediana dos Reels da semana.** Mediana, e não média, para um Reel enorme não esconder os outros (`bombou` em `src/lib/dados.ts`).
7. **O que a pessoa cria na tela fica no navegador.** Ganchos salvos e posts agendados pela tela vão para o `localStorage` (`use-salvo.ts`, com `useSyncExternalStore`), valem só naquele aparelho e somam aos do arquivo. Para virar dado de verdade, usar o comando do Claude Code ou editar `dados/`.
8. **Legenda por regras, sem IA por enquanto.** `gerarLegenda` monta gancho + texto + chamada + hashtags, com o tamanho de cada plataforma (Shorts: só o título, até 100 caracteres; LinkedIn: sem hashtags). A troca por IA acontece só nessa função.
9. **Agendador sem publicar sozinho.** Hoje o post fica na fila com a legenda de cada plataforma para copiar na hora. Publicar exige ligar as contas (ver Próximos passos).
10. **"Preenchido pelo /roteiro" = comando do Claude Code.** O calendário lê `dados/calendario.json`; o `/roteiro` escreve nele. O mesmo vale para `/gancho`, `/tendencias` e `/concorrentes`.
11. **12 fontes de tendências** em `dados/tendencias.json` (Anthropic, OpenAI, Google DeepMind, Meta AI, The Verge, TechCrunch, MIT Technology Review, Tecnoblog, Canaltech, Olhar Digital, Exame, Meio & Mensagem). Potencial: Alto (IA em nutrição, saúde, ferramentas que a nutri usa ou concorrente), Médio (IA para profissional autônomo), Baixo (o resto).
12. **shadcn/ui escrito à mão.** O comando `npx shadcn add` não alcançou o site do shadcn na hora de criar o projeto; os componentes de `src/components/ui/` foram escritos iguais aos do shadcn. Em outra máquina, `npx shadcn@latest add <componente>` funciona normalmente com o `components.json`.
13. **Data de hoje só no navegador.** Com Cache Components, as páginas são geradas no build; ler `new Date()` durante a renderização quebra o build. No calendário, a data vem de `useSyncExternalStore` (no build fica vazia e aparece o mês do primeiro item).
14. **Painel com senha.** `src/proxy.ts` (o antigo middleware, que no Next.js 16 se chama proxy) pede usuário e senha pelo próprio navegador antes de abrir qualquer página; o usuário pode ser qualquer um e só a senha é conferida, em tempo constante (`src/lib/senha.ts`), contra a variável `PAINEL_SENHA` da Vercel. Publicado sem a variável, o painel fica fechado (503) em vez de aberto. No `npm run dev` sem a variável, abre direto. Escolhido no lugar da "Password Protection" da Vercel porque ela só existe no plano Pro. Trocar a senha: mudar a variável na Vercel e publicar de novo (Redeploy).
15. **Vercel com `vercel.json` dizendo `"framework": "nextjs"`.** Na primeira publicação o projeto da Vercel ficou como "Other" e o site respondia 404; o arquivo garante o Next.js mesmo que a configuração do painel da Vercel mude. Endereço: https://painel-maisconstante.vercel.app (projeto `painel-maisconstante`); cada envio para a `main` publica sozinho.

16. **Métricas reais do Instagram (26/11/2026).** App "Painel" na Meta (developers.facebook.com), configuração "API do Instagram (login unificado)" só com `instagram_basic` e `instagram_manage_insights` (só leitura; sem anúncios, mensagens, comentários nem publicação), token de usuário do sistema que não expira, gerado entrando com o @maisconstante. O token fica só na variável `INSTAGRAM_TOKEN` da Vercel e vai no cabeçalho `Authorization`, nunca na URL. `src/lib/instagram.ts` escolhe o endereço pelo token (começa com "IG": `graph.instagram.com`; senão `graph.facebook.com`, com o ID da conta do @maisconstante `17841411895537417` fixo em `ID_MAISCONSTANTE`, que a variável `INSTAGRAM_ID` pode trocar; o token atual é desse segundo tipo), lê seguidores, as últimas 8 semanas da conta (views, alcance, salvamentos e novos seguidores, de segunda a domingo no horário de São Paulo) e os Reels dos últimos 7 dias (views, salvamentos, compartilhamentos; o Instagram não informa seguidores por Reel, que aparece como "—"). `carregarMetricas` usa `"use cache"` com `cacheLife("hours")`: as páginas `/` e `/metricas` são geradas de novo no máximo a cada hora. Se a Meta falhar, mostra o arquivo de exemplo com o motivo e tenta de novo em minutos (`cacheLife("minutes")`); se só uma medida falhar, ela vem como 0 com aviso. Um Reel só "bomba" com pelo menos 3 Reels no período. Versão da API: `VERSAO` em `instagram.ts`. Para publicar posts vai ser preciso outra configuração, com `instagram_content_publish`, e outro token.

17. **Botões "Atualizar agora" e concorrentes automáticos (26/11/2026).** Em Métricas e Concorrentes, o botão chama uma ação do servidor (`src/app/acoes.ts`) que faz `updateTag` da etiqueta (`metricas` ou `concorrentes`, marcada com `cacheTag` em `src/lib/dados.ts`) e `refresh()`: a cópia guardada é jogada fora e a página busca de novo na hora. Os concorrentes vêm do Business Discovery da Meta (`buscarPerfilPublico`): pela conta do @maisconstante, lê seguidores, número de posts e os 25 posts mais recentes de cada perfil da lista; os melhores posts são os 3 mais curtidos desses 25 e o ritmo é contado nas últimas 4 semanas (`ritmoDe`). A lista de perfis, o nome e a linha de conteúdo continuam em `dados/concorrentes.json` (o `/concorrentes` cuida deles), e os números desse arquivo servem de reserva. Atualizam sozinhos uma vez por dia (`cacheLife("days")`); perfil que falhar fica com os números do arquivo e aviso na tela. Testado em 26/11 com o token de verdade: @dietbox.me voltou com seguidores, posts e curtidas dos 25 posts.

## Próximos passos

- **Publicar de verdade:** API de publicação de conteúdo do Instagram; TikTok Content Posting API; YouTube Data API (Shorts); LinkedIn. Cada uma pede aprovação do app na plataforma.
- **Legenda com IA:** trocar `gerarLegenda` por uma chamada à API do Claude numa rota do servidor, com o tom do @maisconstante.
- **Dados que a tela cria indo para o arquivo** (ou para um banco), para valer em qualquer aparelho.
