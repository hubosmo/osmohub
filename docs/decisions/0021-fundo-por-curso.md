# 0021 — Fundo de tela próprio por curso/disciplina e por área

- **Status:** Aceita
- **Data:** 2026-12-12

## Contexto
Cada disciplina (curso, na Osmo) precisa de um fundo próprio, por tema (claro/escuro) e aparelho (computador/celular), com desfoque ajustável.

## Decisão
- Quatro URLs e `fundo_desfoque` (px) em `cursos`. Arquivos no bucket `capas`, em `cursos/<id>/fundo-*`.
- O admin envia as imagens nítidas; o desfoque é CSS, um valor único para os quatro.
- `FundoDeTela` é CSS puro. No layout de `/cursos/[curso]` vale para todas as páginas dentro do curso.
- A área tem os mesmos campos em `areas` (arquivos em `areas/<id>/fundo-*`). A camada dela fica por cima da do curso, na página da área, nos temas e na página da UP quando a área está selecionada. Tema em que a área não tem imagem mostra a do curso.
- Sem imagem de celular usa a de computador do mesmo tema. Tema sem imagem fica sem fundo (não reaproveita a do outro tema, que prejudicaria a leitura).

## Consequências
- A UP não tem fundo próprio.
- Vale para as duas marcas; a migration `20261212200000_curso_fundo` vai para os dois bancos, assim como a `20261212210000_area_fundo`.
