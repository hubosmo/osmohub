# 0023 — Formato de exibição das disciplinas (UPs), escolhido por curso

- **Status:** Aceita
- **Data:** 2026-12-12

## Contexto
Dentro de uma disciplina (curso, na Osmo), as UPs apareciam só como lista em duas colunas. Precisava também de um formato de capas verticais, como o da tela de disciplinas.

## Decisão
- `cursos.exibicao_disciplinas`: `lista` (padrão) ou `stories`, escolhido no `CursoPanel`.
- O formato stories usa capa 9:16 própria (`disciplinas.capa_vertical_url` e `_light`), porque a quadrada ficaria cortada. Sem capa vertical, mostra a quadrada inteira com o nome embaixo.
- Computador: até 4 por linha. Celular: duas fileiras com 2 capas visíveis cada, deslizando para o lado, na ordem de leitura (6 itens = 3 e 3).

## Consequências
A migration `20261212220000_exibicao_ups` vai para os dois bancos. Vale para as duas marcas.
