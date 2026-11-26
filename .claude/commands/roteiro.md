---
description: Preenche o calendário de conteúdo com ganchos e ângulos para os próximos dias
argument-hint: [quantos dias, padrão 7]
---

Preencha o calendário de conteúdo do @maisconstante. Quantos dias: $ARGUMENTS (se não vier nada, 7 dias).

Contexto: o +Constante é um software para nutricionistas (web e celular) com app para a paciente com a marca da nutri, plano alimentar, consultas, financeiro e IA; tem teste grátis. O público do perfil são nutricionistas.

1. Leia `dados/calendario.json`, `dados/ganchos.json`, `dados/tendencias.json` e `dados/metricas.json` (o que "bombou": pelo menos o dobro das views da mediana da semana).
2. Para cada dia sem item a partir de amanhã, proponha um post:
   - `gancho`: adapte um modelo do banco ou um gancho sugerido das tendências de potencial Alto; não repita gancho já usado nos últimos 30 dias.
   - `angulo`: uma frase dizendo o que o vídeo mostra do +Constante (uma tela, um antes e depois, uma dor da nutri).
   - `formato` e `plataformas`: repita o formato do que bombou; pelo menos 3 Reels por semana.
   - `status`: "Roteiro"; `origem`: "/roteiro".
3. Grave em `dados/calendario.json` no formato `ItemCalendario` de `src/lib/tipos.ts`, sem apagar o que já existe.
4. Me mostre a semana numa tabela curta (dia, formato, gancho) e confira `npm run build`.
