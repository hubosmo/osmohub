# 0002 — Responsividade lógica via `useIsMobile`

- **Status:** Aceita (revisada em 2026-12-12)
- **Data:** 2026-09-24

## Contexto
Na época, prefixos responsivos do Tailwind (`md:`, `lg:`) causaram layout quebrado no mobile em `AreaTopicos` (commit "usar JS para detectar viewport em AreaTopicos em vez de Tailwind responsivo"). A regra virou: toda lógica responsiva usa o hook `useIsMobile` (`src/hooks/useIsMobile.ts`, padrão < 768px).

## Decisão
- **Só aparência** (espaçamento, tamanho, mostrar ou esconder): prefixos do Tailwind (`sm:`, `md:`, `lg:`) são permitidos.
- **Estrutura ou comportamento** (outro layout, outro texto, lógica): `useIsMobile()`.
- `@media` em `<style>` JSX é aceito para CSS puro.

## Revisão (2026-12-12)
A regra anterior proibia os prefixos. Conferido no CSS compilado: o Tailwind v4 os gera (`md:hidden`, `lg:flex`), e eles já eram usados em vários componentes. O problema antigo no `AreaTopicos` foi pontual.

## Consequências
- Não recriar `useEffect` de viewport dentro de componentes.
- `useIsMobile` começa como `false` no servidor: para o que precisa estar certo no primeiro quadro, preferir CSS (prefixo ou `@media`).
