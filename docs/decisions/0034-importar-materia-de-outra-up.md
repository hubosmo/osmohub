# 0034 — Reaproveitar cor e fundos de uma matéria de outra UP copiando os arquivos

**Status:** Aceita

## Contexto

Na Oxígeno a mesma matéria (Biología, Química Biológica…) aparece em várias UPs, cada uma como uma `Area` própria. Todas repetiam o mesmo nome, a mesma cor e os mesmos 4 fundos, subidos à mão a cada UP.

## Decisão

- Ao criar uma matéria («Nueva área…» na árvore) ou pelo card «Importar de otra materia» no painel da área, o admin digita o nome e escolhe uma sugestão. Digitar um nome novo continua criando a matéria vazia.
- Importa: **nome** (só ao criar), **cor**, **4 fundos** e **desfoque**. Não importa descrição nem a capa quadrada (`capa_url`, `capa_url_light`): essas são específicas da UP.
- Cada nome aparece uma vez nas sugestões, com a matéria da **primeira UP** onde foi cadastrada (menor ordem de curso/UP/matéria), e só se ela tiver cor ou algum fundo. Vale o estado atual da origem.
- Os arquivos são **copiados** no Storage para `areas/<destino>/…` (nova URL com `?v=`), não compartilhados: cada matéria continua independente, e apagar ou trocar o fundo de uma não quebra as outras. Isso evita herança por nome e não exige migration.
- Em matéria que já existe, importar substitui os fundos atuais (o painel avisa antes).

## Consequências

- O Storage guarda uma cópia por UP (poucos KB por imagem; aceitável).
- Se a origem mudar depois, as cópias não acompanham: importar de novo atualiza.
