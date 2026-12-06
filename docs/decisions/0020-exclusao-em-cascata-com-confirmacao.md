# 0020 — Exclusão de conteúdo em cascata, com confirmação pelo nome

- **Status:** Aceita
- **Data:** 2026-12-06

## Contexto
O botão "Eliminar" dos painéis do admin (curso, disciplina, área, tópico) apagava no clique, sem confirmação. E as chaves entre os níveis são `ON DELETE RESTRICT`: um nível com algo dentro, um tópico com vídeo, artigo ou progresso de aluno não podiam ser apagados, e o admin caía num erro genérico. Para apagar uma UP inteira era preciso descer tema por tema, e alguns temas nem saíam.

Alternativas: (a) bloquear com mensagem clara ("tiene 3 áreas; elimínalas primero") e só pôr um modal; (b) apagar em cascata com confirmação.

## Decisão
**(b) Cascata com confirmação pelo nome.**

- Modal (`ExcluirConteudoButton`) mostra tudo o que vai junto: níveis abaixo, vídeos, artigos, imagens do atlas, tabelas e quantos alunos perdem progresso.
- Com conteúdo dentro, o botão só libera depois de digitar o nome do item (como ao apagar um repositório no GitHub). Vazio: confirmação simples. O servidor confere o nome de novo.
- `lib/db/exclusao-conteudo.ts` apaga numa transação, de baixo para cima (progresso, simulações vinculadas, vídeo, artigo, tópicos, áreas, disciplinas, curso) e zera o "último tema visto" dos alunos. O resto sai pelo `ON DELETE CASCADE` do banco (atlas, tabelas, vínculos com quiz e modelo 3D, itens do Mi plan); novedades ficam sem tema.
- Quizzes e modelos 3D continuam na biblioteca. As capas do item e dos níveis abaixo são apagadas do Storage; as imagens do atlas não, porque questões de quiz podem usar a mesma URL.
- Sem mudança no schema: as chaves continuam RESTRICT, então nada é apagado em cascata por acidente fora desse fluxo.

## Consequências
- Não existe "desfazer": a proteção é o resumo e a digitação do nome.
- Ações antigas `deletar*Content` removidas; exclusão de conteúdo só por `lib/actions/content-exclusao.ts`.
