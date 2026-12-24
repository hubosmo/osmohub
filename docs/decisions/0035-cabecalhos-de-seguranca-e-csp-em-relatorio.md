# 0035 — Cabeçalhos de segurança e CSP primeiro só em modo relatório

**Status:** Aceita

## Contexto

O site não definia nenhum cabeçalho de segurança (risco R4 em [docs/seguranca.md](../seguranca.md)). A Content-Security-Policy (CSP) é a mais útil, mas também a que mais pode quebrar a plataforma: ela precisa conhecer Supabase, Bunny, YouTube, Vimeo e o `<model-viewer>`, e o Next só consegue o `nonce` (o jeito estrito, sem `unsafe-inline`) com o middleware e renderização dinâmica em todas as páginas.

## Decisão

- Em `next.config.ts`, para todas as rotas: `Strict-Transport-Security` (2 anos, sem `includeSubDomains` nem `preload`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` (sem câmera, microfone nem localização). Esses valem desde já.
- A CSP sai como **`Content-Security-Policy-Report-Only`**: o navegador não bloqueia nada, só mostra no console o que bloquearia. Tem `unsafe-inline` em script e estilo (o Next e o script do splash usam inline) e `wasm-unsafe-eval` para o decodificador do modelo 3D.
- Quando uma rodada de testes (vídeo de cada provedor, modelo 3D, imagens, login, PDF) não mostrar nenhum aviso, trocar para `Content-Security-Policy`. Trocar `unsafe-inline` por `nonce` fica para depois, junto com a migração de `middleware.ts` para `proxy.ts` (feita em 2026-12-23, ADR 0037).
- `allowedOrigins` das Server Actions só inclui `localhost` fora de produção.
- Ao integrar pagamento, incluir as origens do Mercado Pago e do Asaas em `script-src`, `frame-src` e `connect-src` antes de passar para o modo que bloqueia.

## Consequências

- Nenhuma tela muda hoje: só aparecem avisos no console.
- Cada nova origem externa (vídeo, fonte, pagamento) precisa entrar na lista de `next.config.ts`, senão o aviso aparece e, depois da troca, o recurso é bloqueado.

## Atualização: modo que bloqueia (2026-12-24)

Testes em produção sem avisos de CSP (tema com vídeo, artigo, atlas e questionário; painel do admin). O cabeçalho passou a ser `Content-Security-Policy`. Antes da troca, a lista ganhou `https://www.gstatic.com` em `script-src` e `connect-src`: o `<model-viewer>` baixa de lá os descompactadores Draco/KTX2, e nenhum modelo comprimido com Draco tinha sido aberto no teste. Não testados no modo que bloqueia: modelo 3D, envio de arquivo no admin e login com Google. Se algo parar de funcionar, voltar a chave para `Content-Security-Policy-Report-Only` e ler o aviso no console.
