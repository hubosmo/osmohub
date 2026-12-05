# 0009 — Hospedagem de vídeo além do Vimeo gratuito

- **Status:** Aceita (Bunny Stream, 2026-11)
- **Data:** 2026-10-15

## Contexto
Hoje o vídeo do tópico é um embed de YouTube/Vimeo (`toVideoEmbed` em `TopicVideoSection.tsx`). O Vimeo gratuito limita upload (cerca de 5 GB no total) e mostra marca. O `CLAUDE.md` e o `lib/env.ts` já preveem Mux, mas a integração não existe. A meta é atender cerca de 250 a 300 alunos.

## Alternativas
- **Mux:** melhor API e analytics; modo de teste com marca d'água para desenvolvimento.
- **Cloudflare Stream:** bem mais barato na lista de preços; o projeto já planeja Cloudflare R2.
- Opções de plano gratuito (Dailymotion, Streamable, Vidyard e Wistia gratuitos): limites de vídeos e duração inviabilizam produção.

## Decisão
**Atualização 2026-11:** adotado o **Bunny Stream** (biblioteca "Osmo Hub", embed por URL `iframe.mediadelivery.net`/`player.mediadelivery.net`). Duração e capa vêm da API do Bunny (`lib/video/bunny.ts`, variáveis `BUNNY_STREAM_API_KEY` e `BUNNY_CDN_HOSTNAME`); o progresso do aluno vem do player via `postMessage` (ADR 0015). YouTube e Vimeo continuam aceitos. As variáveis do Mux em `lib/env.ts` ficam sem uso.

Texto original: Direção atual: desenvolver em modo de teste do Mux (custo zero) e comparar com Cloudflare Stream antes do lançamento.

## Consequências
- Estimativas de custo para 250 a 300 alunos (cenário médio): Cloudflare Stream na casa de dezenas de dólares por mês, Mux na casa de uma centena. **São estimativas feitas a partir de preços de lista de memória; confirmar nas tabelas oficiais antes de decidir.**
- A decisão afeta `Video` no schema (`mux_playback_id`), `TopicVideoSection` e o upload no admin.
