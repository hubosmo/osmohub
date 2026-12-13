# 0026 — Identidade das capas na interface (Oxígeno) e telas sem conteúdo

- **Status:** Aceita
- **Data:** 2026-12-13

## Contexto
As capas da Oxígeno usam formas totalmente arredondadas e a fonte New Era Casual; a interface não acompanhava.

## Decisão
- Só na Oxígeno: botões de ação em pílula com a fonte das capas (`.btn-capa`); menus e buscas em pílula (`.canto-pilula`) com a fonte normal, que lê melhor em itens longos.
- Caixas de conteúdo mantêm os cantos suaves; o admin não muda.
- Nas duas marcas: tela ou seção sem conteúdo usa `student/EstadoVazio` (bolhas, selo em duas formas e uma saída). A Osmo usa as cores e a fonte dela.

## Consequências
A regra de raio do design system ganha uma exceção por marca. Conferir a licença web da New Era Casual, agora usada também nos botões.

## Atualização

A tela de resultado do questionário segue a mesma identidade: nome do aluno no título das capas, medidor em forma de bolha de O₂ no lugar do anel, bolhas nas cores do tema no lugar do confete e os «Términos cubiertos» para repassar.
