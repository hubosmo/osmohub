# 0027 — Seções próprias para questionários, Atlas 3D e simulações

- **Status:** Aceita (Cuestionarios implementado, falta testar; simulados e demais seções pendentes)
- **Data:** 2026-12-13

## Contexto
Questionários, modelos 3D e simulações ficam dentro do tema. O aluno precisa também chegar neles direto pelo header. Os três já são bibliotecas ligadas aos temas (`topico_quizzes`, `topico_modelos_3d`, `topico_simulacoes`).

## Decisão
**Um conteúdo, duas portas:** o mesmo item aparece dentro do tema e na sua seção. Nada é duplicado.

- Header: `Disciplinas · Cuestionarios · Atlas 3D · Simulaciones · Mi plan` (no celular, no menu lateral).
- Cada seção tem lista (filtro por disciplina → UP → matéria, com busca) e página do item, com «Temas relacionados».
- A classificação vem dos temas ligados. Aparece só o que está publicado e ligado a um tema publicado.
- Tentativas de quiz continuam gravadas por questionário: fazer pela seção ou pelo tema conta igual (ADR 0014).

**Simulados:** um questionário pode existir sem tema, com um «Alcance» opcional no admin: uma UP (parcial) ou uma disciplina (final). Vale a regra de publicação pelo próprio questionário e pelo alcance. A página de Cuestionarios tem as abas «Simulacros» e «Por tema». Atlas 3D e simulações seguem ligados só a temas.

Na Osmo os mesmos níveis têm outros nomes (`MARCA.niveis`): usar `nomeDoNivel()`.

## Ordem
1. Cuestionarios (o player já existe).
2. Atlas 3D (o visualizador já existe).
3. Simulaciones (depois do motor, Fase 6 do guia).

Depois: montar simulado sorteando questões dos questionários dos temas.

## Consequências
- Simulados pedem migration com duas colunas opcionais em `quizzes` (UP e disciplina), nos dois bancos (ADR 0012), e o campo no admin. Ao excluir uma UP ou disciplina, a exclusão em cascata (ADR 0020) precisa tratar os simulados dela.
- O header passa de «muy pronto» em `/simulaciones` para a lista quando houver simulações.
- Endereços por id na primeira versão; endereços legíveis pediriam um `slug` em `quizzes` e `modelos_3d`.

## Prática personalizada («Arma tu práctica»)

- A disciplina, UP e matéria de um questionário vêm dos temas vinculados: não há campos próprios no questionário, para a informação não se repetir nem se contradizer.
- As matérias são escolhidas nos círculos do card, como atalho: com todas valendo, tocar fica só com aquela; os toques seguintes somam ou tiram; sem nenhuma marcada, voltam todas. O recorte também filtra a lista.
- A prática junta as perguntas dos questionários publicados do recorte, com quantidade e tempo escolhidos, em `/quizzes/practica/session`.
- Nesta versão ela **não grava tentativa**: o histórico é por questionário (`quiz_tentativas`), e guardá-lo exigiria migration nos dois bancos.
