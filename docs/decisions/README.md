# Registro de Decisões (ADRs)

Cada decisão técnica ou de produto relevante vira um arquivo curto aqui. O objetivo é que ninguém (nem a IA) refaça uma discussão já resolvida ou quebre um padrão sem saber por quê.

## Quando criar um ADR

- Escolha entre alternativas reais (biblioteca, serviço, padrão de código).
- Regra que o código deve seguir daqui para frente.
- Correção de bug cuja causa revela uma regra ("nunca faça X porque Y").

Não criar para: ajuste visual pontual, bugfix sem lição geral.

## Como criar

1. Copiar o template abaixo para `NNNN-titulo-curto.md` (próximo número livre).
2. Preencher em até ~20 linhas. Se passar disso, a decisão está grande demais: quebrar.
3. Adicionar a linha no índice desta página.
4. Nunca apagar um ADR. Se a decisão mudar, criar um novo e marcar o antigo como `Substituída por NNNN`.

## Status possíveis

`Proposta` (ainda não decidida) · `Aceita` (vale hoje) · `Em revisão` (há dúvida aberta) · `Substituída`

## Template

```md
# NNNN — Título

- **Status:** Aceita
- **Data:** AAAA-MM-DD

## Contexto
O problema e as alternativas consideradas.

## Decisão
O que ficou decidido, em uma frase direta.

## Consequências
O que passa a valer no código. Riscos e pendências.
```

## Índice

| # | Decisão | Status |
|---|---|---|
| [0001](0001-idioma-es-419.md) | Idioma da interface: espanhol latino | Aceita |
| [0002](0002-viewport-via-hook.md) | Responsividade: prefixos para aparência, `useIsMobile` para estrutura | Aceita |
| [0003](0003-server-actions-por-dominio.md) | Um arquivo de server actions por domínio | Aceita |
| [0004](0004-quiz-fora-do-layout-student.md) | Sessão de quiz em route group próprio | Aceita |
| [0005](0005-retorno-do-quiz-via-back.md) | Retorno do quiz ao tópico de origem via `?back=` | Aceita |
| [0006](0006-tentativas-em-questoes-binarias.md) | Questões com 2 opções têm sempre 1 tentativa | Aceita |
| [0007](0007-transicao-de-pagina-fade-simples.md) | Transição de página: só fade-in, sem `AnimatePresence` | Aceita |
| [0008](0008-imagens-do-atlas-preload-decode.md) | Imagens do atlas: preload + decode antes de trocar | Aceita |
| [0009](0009-hospedagem-de-video.md) | Hospedagem de vídeo além do Vimeo gratuito (Bunny Stream) | Aceita |
| [0010](0010-modelos-3d.md) | Modelos 3D nos tópicos | Proposta |
| [0011](0011-autorizacao-admin-em-camadas.md) | Autorização do admin em camadas (middleware, layout, actions) | Aceita |
| [0012](0012-historico-de-migrations-reiniciado.md) | Histórico de migrations reiniciado com um baseline | Aceita |
| [0013](0013-estado-no-navegador-sem-setstate-em-efeito.md) | Estado do navegador sem `setState` dentro de `useEffect` | Aceita |
| [0014](0014-tentativas-de-quiz-pontuacao-no-servidor.md) | Tentativas de quiz: a pontuação é calculada no servidor | Aceita |
| [0015](0015-progresso-do-topico.md) | Progresso do tópico: artigo lido e quiz aprovado | Aceita |
| [0016](0016-mi-plan-pastas-do-aluno.md) | Mi Plan: pastas pessoais do aluno | Aceita |
| [0017](0017-atlas-3d-biblioteca-de-modelos.md) | Atlas 3D: biblioteca de modelos separada, vinculada aos tópicos | Aceita |
| [0018](0018-novedades-feed-manual.md) | Novedades: feed manual de novidades de conteúdo | Aceita |
| [0019](0019-duas-marcas-mesmo-codigo.md) | Duas marcas no mesmo código (Osmo e Oxígeno) | Aceita |
| [0020](0020-exclusao-em-cascata-com-confirmacao.md) | Exclusão de conteúdo em cascata, com confirmação pelo nome | Aceita |
| [0021](0021-fundo-por-curso.md) | Fundo de tela próprio por curso/disciplina e por área | Aceita |
| [0022](0022-key-no-painel-admin.md) | O painel do admin é recriado a cada item selecionado (`key`) | Aceita |
| [0023](0023-exibicao-das-disciplinas.md) | Formato de exibição das disciplinas (UPs): lista ou stories | Aceita |
| [0024](0024-progresso-visivel-nas-listas.md) | Progresso do aluno visível nas listas e no painel | Aceita |
| [0025](0025-sons-e-animacoes.md) | Sons e animações nas telas do aluno | Aceita |
| [0026](0026-identidade-das-capas-na-interface.md) | Identidade das capas na interface (Oxígeno) e telas sem conteúdo | Aceita |
| [0027](0027-secoes-proprias-para-questionarios-atlas-e-simulacoes.md) | Seções próprias para questionários, Atlas 3D e simulações | Aceita |
| [0028](0028-contorno-de-luz-e-reflexo-nos-cards.md) | Contorno de luz nos cards e reflexo só sobre imagem | Aceita |
| [0029](0029-venda-da-oxigeno-planos-e-pagamento.md) | Venda da Oxígeno: mensal ou anual por disciplina, Mercado Pago e Pix (Asaas) | Aceita |
| [0030](0030-glossario-e-links-de-tema-no-artigo.md) | Glossário compartilhado e links de tema dentro do artigo | Aceita |
| [0031](0031-importar-conteudo-por-resposta-de-ia.md) | Importar o conteúdo do tema a partir da resposta colada de uma IA | Aceita |
| [0032](0032-videos-complementares-do-tema.md) | Vídeos complementares do tema (clase animada, refuerzo) | Aceita |
| [0033](0033-pdf-do-tema-no-navegador.md) | PDF do tema montado no navegador, com react-pdf | Aceita |
| [0034](0034-importar-materia-de-outra-up.md) | Reaproveitar cor e fundos de uma matéria de outra UP copiando os arquivos | Aceita |
| [0035](0035-cabecalhos-de-seguranca-e-csp-em-relatorio.md) | Cabeçalhos de segurança e CSP primeiro só em modo relatório | Aceita |
| [0036](0036-um-aparelho-por-conta-e-video-com-link-assinado.md) | Um aparelho por conta e vídeo com link assinado | Aceita |
| [0037](0037-proxy-no-node-em-vez-de-middleware-no-edge.md) | `proxy.ts` (Node.js) no lugar de `middleware.ts` (edge) | Aceita |
| [0038](0038-proxy-confere-token-localmente.md) | O proxy confere o token localmente; a sessão é confirmada nos layouts | Aceita |
| [0039](0039-link-de-email-com-token-hash.md) | Link de e-mail com `token_hash`: funciona em qualquer aparelho | Aceita |
| [0040](0040-ip-do-aluno-no-supabase-auth.md) | O IP do aluno vai para o Supabase Auth (limite de tentativas por pessoa) | Aceita |
| [0041](0041-captcha-turnstile-conferido-no-servidor.md) | CAPTCHA (Turnstile) nas telas de conta, conferido no nosso servidor | Aceita |
| [0042](0042-login-com-google.md) | Entrar e cadastrar com Google, com o botão ligado por variável | Aceita |
| [0043](0043-paginas-legais.md) | Páginas de termos e privacidade (lei argentina, texto em rascunho) | Aceita |
| [0044](0044-limite-de-senhas-erradas.md) | Limite próprio de senhas erradas no login (por e-mail + IP) | Aceita |
| [0045](0045-mi-cuenta-nome-e-foto.md) | Página «Mi cuenta», nome escolhido pelo aluno e foto do Google | Aceita |
| [0046](0046-mi-cuenta-foto-senha-e-dados.md) | «Mi cuenta»: foto própria, senha atual obrigatória e download dos dados | Aceita |
| [0047](0047-calendario-e-plano-de-estudo.md) | Calendário em «Mi plan» e plano de estudo calculado | Aceita |
| [0048](0048-conquistas-do-aluno.md) | Conquistas do aluno: catálogo no código, gravadas e comemoradas sem interromper | Aceita |
| [0049](0049-regras-de-acesso-ao-conteudo.md) | Regras de acesso ao conteúdo (Oxígeno): amostra, cadeado e liberação por e-mail | Aceita |
| [0050](0050-prova-gratuita.md) | Prova gratuita de 30 minutos e bloqueio de conteúdo | Aceita |
| [0051](0051-pagamentos.md) | Pagamentos: Mercado Pago (pesos) e Asaas (Pix) | Aceita |
