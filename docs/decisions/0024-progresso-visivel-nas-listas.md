# 0024 — Progresso do aluno visível nas listas e no painel

- **Status:** Aceita
- **Data:** 2026-12-13

## Contexto
O status de um tema (ADR 0015) já era calculado, mas os cards mostravam barra fixa em `0/N` e círculos vazios.

## Decisão
- Página da UP, página da área e painel usam o status real (`getStatusDosTopicos` / `getPartesDosTopicos`), calculado no servidor.
- Contagens e porcentagens só incluem temas com alguma parte mensurável (`resumoProgresso`, `lib/progresso.ts`); senão o aluno nunca chegaria a 100 %.
- A porcentagem da UP arredonda para baixo. «UP completada» só aparece se todas as áreas têm temas; com área vazia mostra «100 % de lo disponible».
- Área concluída: ✓ verde (`--success`), porque a cor da área já indica a selecionada.
- Painel: com o último tema concluído, o card oferece o próximo pendente da UP (`lib/db/continuar.ts`).

## Consequências
Sem migration. Listas novas de temas devem usar `TemaCard` e `resumoProgresso`.
