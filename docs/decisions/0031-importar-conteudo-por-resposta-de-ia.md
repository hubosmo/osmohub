# 0031 — Importar o conteúdo do tema a partir da resposta de uma IA

**Status:** Aceita

## Contexto

Os textos de um tema (descrições, objetivo, legenda, artigo, tabelas, questionário e glossário) saem de uma transcrição e eram preenchidos campo a campo.

## Decisão

O painel do tema tem o card «Importar contenido»: copia um prompt com o texto base, recebe a resposta colada de uma IA externa, mostra uma prévia e grava cada parte no seu campo.

- Sem API de IA: não há custo por uso nem chave no servidor.
- A resposta é um markdown com títulos fixos, lido por `lib/importacao/ler.ts`. JSON foi descartado porque textos longos quebram o formato com facilidade.
- Nada é publicado: o tema mantém o estado, o questionário entra oculto e parte que já tem conteúdo vem desmarcada.
- Termos do glossário sugeridos vêm marcados; outros que só aparecem no texto vêm desmarcados, porque o sentido pode ser outro.

## Consequências

O formato pedido (`prompt.ts`) e o leitor (`ler.ts`) mudam juntos. A qualidade depende da IA usada: o conteúdo precisa de revisão. Um botão com API pode reaproveitar a prévia e a gravação.
