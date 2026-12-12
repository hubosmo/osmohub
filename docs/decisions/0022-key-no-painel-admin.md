# 0022 — O painel do admin é recriado a cada item selecionado (`key`)

**Status:** Aceita · 2026-12-12

## Contexto

Em `/admin/content`, trocar de item na árvore muda só o `searchParams`: a página continua a mesma. Os painéis usam campos não controlados (`defaultValue`, `defaultChecked`), que o React só lê quando o campo é criado. Sem `key`, ele reaproveitava os campos do item anterior: nome, descrição, cor e "Publicado" de um item apareciam em outro, e **Guardar** gravaria esses valores no item errado. O mesmo valia para o estado dos componentes cliente (pré-visualização de capa, editores).

## Decisão

A área do painel em `admin/content/page.tsx` leva `key={`${selectedType}:${selectedId}`}`. Cada item selecionado monta o formulário do zero.

## Regra

Quando o item editado muda por `searchParams` ou por estado (sem trocar de segmento de rota), o formulário precisa de `key` com o ID do item. Rotas `[id]`, como quizzes e modelos 3D, já são recriadas pelo Next.

## Consequências

Texto digitado e não salvo é descartado ao trocar de item.
