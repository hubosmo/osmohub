# 0048 — Conquistas do aluno

**Status:** Aceita (2026-12-27)

## Contexto

Queremos que o avanço do aluno seja visível e gratificante, como num jogo: conquistas com comemoração e, depois, níveis por curso. A plataforma já registra vídeo assistido, artigo lido e tentativas de cuestionario.

## Decisão

- **Catálogo no código** (`lib/conquistas.ts`), sem cadastro no admin, igual nas duas marcas. A conquista de UP (Osmo: matéria) é uma por UP fechada.
- **A conquista ganha é gravada** (`conquistas_alumno`) e não é retirada. A porcentagem cai quando entra conteúdo novo; o que o aluno ganhou, não. Gravar também é o que permite saber o que ainda não foi comemorado (`vista_em`).
- **A conferência é no servidor**, a partir do progresso já gravado. O cliente não informa nada: só pede a revisão e diz quais já viu.
- **Quando conferir:** ao abrir a plataforma e depois de cada vídeo, artigo ou cuestionario registrado (`lib/conquistas-cliente.ts`).
- **Como comemorar:** uma conquista comum vira um aviso no canto; um marco, ou várias juntas, um popup. Nada aparece com vídeo tocando ou cuestionario em andamento. O botão «Sonido» vale para elas. São os únicos sons em arquivo (`public/sons/`, CC0): uma fanfarra no popup e um toque curto no aviso; o resto do sistema segue com sons gerados por código.
- **Três níveis visuais** (primer paso = bronze, dominio = prata, hito = ouro): medalha, troféu, raios e confete crescem com o nível; o popup usa o mais alto que mostra.
- **No máximo 4 por tela** no popup, sem rolagem interna; o resto vai para telas seguintes, do nível mais simples ao mais alto. No celular as linhas ficam só com o título.
- **Quem já tinha progresso** recebe tudo num único popup.

## Nível do aluno

- Por curso (na Oxígeno, disciplina), pela porcentagem de temas completos: 0, 10, 30, 55 e 80 (`lib/niveis-aluno.ts`). Nomes por marca (`nomesDeNivel` em `lib/brand.ts`): Explorador, Descubridor, Anatomista (Osmo: Investigador), Científico, Integrador.
- **Nível conquistado não se perde:** a subida é gravada como conquista `nivel:<curso>:<n>` e vale como piso.
- Aparece ao lado do nome nas boas-vindas (curso do último tema visto) e em «Mi progreso», junto da galeria «Mis logros».

## Metas de longo prazo

Para a galeria não se esgotar antes dos níveis altos: 100 e 200 temas, 50 cuestionarios, curso completo (um por curso, `curso:<slug>`) e o card do último nível.

## Alternativas descartadas

- **Calcular sempre, sem gravar** (como o calendário, ADR 0047): o aluno perderia conquistas quando o conteúdo crescesse e a comemoração repetiria.
- **Conquistas cadastradas no admin:** mais trabalho de gestão sem ganho agora.

## Pendente

Sequência de dias de estudo (fase 3, exige registrar os dias).

## Entrada no primeiro nível (2026-12-27)

O aluno novo não começa com o emblema. Na primeira vez que sai do painel, o popup «¡Ahora eres Explorador!» (chave `bienvenida`, só para quem não tem nenhuma conquista) o apresenta às conquistas, e só então o emblema aparece nas boas-vindas.

**Botão de jogo (2026-12-27):** só na tela de vitória (`PopupDeConquista`), o botão principal usa `.btn-jogo` (relevo que afunda no clique, cores de `--accent`). É uma exceção de propósito: não usar no resto da plataforma.
