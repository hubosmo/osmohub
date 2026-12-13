# 0025 — Sons e animações nas telas do aluno

- **Status:** Aceita
- **Data:** 2026-12-13

## Contexto
Pedido de uma navegação mais estimulante, sem atrapalhar o estudo.

## Decisão
**Sons**
- Gerados por código (Web Audio, `lib/sons.ts`): sem arquivos nem licença. Tocados só por `tocarSom`.
- Botão «Sonido» na barra de cima e no menu do celular; ligado por padrão, lembrado no aparelho (`osmo_som`), vale também para o quiz.
- Botão: uma bolha. Card: bolha dupla (`data-som="cartao"`). Cabeçalho: o toque de «ativar sonido» (`data-som="barra"`). Toda troca de página: sopro, depois do som do clique. Conquistas (tema concluído, quiz aprovado, tema guardado) têm som próprio. Admin é silencioso.
- O clique é ouvido por delegação (`layout/SonsDeClique`), sem `onClick` em cada botão.

**Animações**
- Por CSS (`globals.css`), sempre dentro de `prefers-reduced-motion: no-preference`; a entrada usa `fill-mode: backwards`, para não sobrar transform depois.
- Na página do tema, só blocos inteiros surgem ao rolar, nunca parágrafos do artigo.

## Consequências
`somLigado` lê o `localStorage` direto, fora do React, na hora de tocar. É a exceção ao ADR 0013, que trata de leitura durante a renderização.
