# 0030 — Glossário compartilhado e links de tema dentro do artigo

**Status:** Aceita (2026-12-16)

## Contexto

O aluno encontra no artigo termos que são assunto de outro tema ou que pedem só uma definição curta. O editor só tinha link comum, com endereço digitado.

## Decisão

- Duas marcas no Tiptap: `temaLink` (guarda `topicoId`) e `definicion` (guarda `termoId`). O artigo guarda o **id**, nunca o endereço nem o texto da definição.
- Definições ficam num glossário compartilhado (`glossario_termos`): corrigir uma vez corrige em todos os artigos.
- Na página do aluno o destino é buscado no servidor (`ArtigoComEnlaces`). Marca que aponta para tema não publicado, excluído, ou termo inexistente vira texto comum.
- Tocar num link de tema abre um cartão com o botão «Ir al tema»: um toque sem querer não tira o aluno da leitura.
- No editor, um nome que já existe (sem diferenciar acento, maiúsculas ou plural, `lib/glossario-chave.ts`) é reaproveitado; renomear um termo só acontece com a caixa marcada.
- O popup é uma folha arrastável no celular e um balão ao lado da palavra no computador, com a matéria do artigo e setas entre os termos do texto.
- A diferença visual é traço e ícone (contínua com seta; pontilhada), não só cor.

## Consequências

- Migration `20261216150000_glossario` precisa ir aos dois bancos antes de o código ser publicado.
- O glossário é gerido em `/admin/glosario` (criar, editar, apagar, uso por artigo) e também pelo editor. Apagar um termo em uso deixa a palavra como texto comum.
- Vale só para artigos; legendas e outros textos (MiniEditor) ficam para depois.
