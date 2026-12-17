# 0032 — Vídeos complementares do tema (clase animada, refuerzo)

**Status:** Aceita

## Contexto

Na Kiwify, uma aula animada sobre o mesmo assunto é uma lição separada, ao lado da aula normal. Aqui um tema tinha um único vídeo (`videos.topico_id` único), e um tema separado só para a versão animada repetiria artigo, questionário e glosario ou deixaria o tema sem eles.

## Decisão

- Nova tabela `videos_extras`: um vídeo complementar por **tipo** em cada tema (`@@unique([topico_id, tipo])`), com título, introdução, legenda, link e duração. O vídeo principal (`videos`) não mudou.
- Os tipos ficam em `lib/video/tipos-extra.ts` (`animada` e `refuerzo`); um tipo novo é só uma linha ali.
- Aluno: com complementar, a seção de vídeo ganha um seletor («Clase» | «Clase animada») com ícone e cor de destaque nas abas complementares; sem ele, nada muda. Só a aba escolhida monta o player. O card do tema na lista mostra o selo «Animada».
- «Vídeo assistido» do tema conta com qualquer uma das versões: o rastreador usa só o `topico_id`.
- Admin: no card de vídeo do tema, «Videos complementarios» (só aparece depois do vídeo principal), com `lib/actions/content-video-extra.ts`.
- Excluir o tema, a área, a UP ou o curso apaga também os complementares.

## Consequências

- Migration `20261217120000_videos_extras` precisa ir para os dois bancos (Osmo e Oxígeno) **antes** de publicar o código: a página do tema consulta a tabela.
- A importação por IA (ADR 0031) não trata os complementares; eles se cadastram no painel.
- Se um dia houver vários vídeos do mesmo tipo no mesmo tema, troca-se o índice único por uma ordem.
