# Segurança

Base de segurança da Osmo e da Oxígeno (mesmo código, dois bancos). Este arquivo registra o que já está protegido, o que é risco e o que falta verificar. Atualizar a cada auditoria e a cada mudança de acesso ou pagamento.

Legenda: **OK** confirmado · **RISCO** precisa de correção · **VERIFICAR** não foi possível confirmar pelo código.

Última auditoria: 2026-12-23 (curta, só leitura: código, os dois bancos e `pnpm audit`). A auditoria completa, com pagamento e acesso, vem depois da Fase 12.

---

## 1. O que está protegido

| Item | Estado | Como |
|---|---|---|
| Banco acessado direto pelo navegador | **OK** | RLS ligada em todas as tabelas de `public`, nos dois bancos, sem nenhuma política. Com a chave pública do Supabase (`anon`) não se lê nem se grava nada; todo o acesso passa pelo servidor (Prisma) |
| Senhas | **OK** | Guardadas pelo Supabase Auth (hash). O sistema não toca nelas |
| Rotas protegidas | **OK** | `proxy.ts` (antigo middleware) exige token com assinatura válida (`getClaims`) e os layouts protegidos confirmam a sessão no Supabase (`exigirSessao`, ADR 0038) e falha fechada (sem sessão ou erro ao validar, vai para o login) |
| Senha fora dos logs | **OK** | `logging.serverFunctions: false` no `next.config.ts`: em desenvolvimento o Next escrevia no terminal os argumentos das server actions, inclusive a senha do `loginAction` (achado em 2026-12-23) |
| Papel de admin | **OK** | Vem de `app_metadata` ou da tabela `users`, nunca de `user_metadata` (que o usuário edita). Checado em `(admin)/layout.tsx` e por `requireAdmin()` em cada action (ADR 0011). `npm run check` barra action de admin sem a guarda |
| SQL injection | **OK** | As 3 consultas cruas (`search.ts`, `imagens-uso.ts`) usam template do Prisma, que parametriza |
| Redirecionamento aberto | **OK** | Destino vindo da URL passa por `safeInternalPath` |
| Segredos no repositório | **OK** | `.env*` no `.gitignore`; nenhum arquivo de segredo versionado; nenhuma chave no código nem nas mensagens de commit (busca por padrões de chave) |
| Chave de serviço do Supabase | **OK** | Só em código de servidor (`lib/supabase/admin.ts`, `lib/storage/*`, actions de admin) |
| Uploads | **OK** | Buckets limitam tipo e tamanho: `capas` (jpeg, png, webp; 10 MB) e `modelos-3d` (glb; 30 MB) |
| Rotas de API | **OK** | Só existe `auth/callback`. A página `/auth/confirm` usa uma server action pública cuja credencial é o `token_hash` de uso único (destino definido pelo tipo do link). Não há outras rotas expostas |
| Usuários com papel alto | **OK** | Cada banco tem 1 admin. Osmo: 1 admin e 1 aluno; Oxígeno: 1 admin |

---

## 2. Riscos

### Crítico

**R1. RESOLVIDO em 2026-12-23: Next.js atualizado de 16.3.4 para 16.4.6** (e `eslint-config-next` igual). Texto original do risco: Next.js 16.3.4 com falhas conhecidas (`pnpm audit`). Corrigidas em 16.4.1 ou mais novo:
- execução remota de código sem login no otimizador de imagens com SVG;
- execução remota de código em `next/og` (`ImageResponse`);
- execução remota de código em funções `use cache` que devolvem arrays tipados;
- negação de serviço nas Server Actions;
- SSRF no otimizador de imagens.

Depois da atualização, `pnpm audit` não lista mais nenhuma falha crítica nem do `next`. Falta testar as telas e um build de produção antes de publicar. O aviso do Next 16.4 sobre `middleware.ts` → `proxy.ts` foi resolvido em 2026-12-23 (ADR 0037).

### Alto

**R2. Chaves expostas no chat. Fazer na hora de colocar a Oxígeno em produção** (decidido em 2026-12-23: hoje não há alunos reais, e as variáveis da Vercel precisam ser cadastradas nessa hora de qualquer jeito). **Não lançar com as chaves que passaram pelo chat.** As chaves da Bunny e as do Supabase da Oxígeno foram coladas na conversa; o risco é só quem tiver acesso a esse histórico (fica em texto no computador do usuário). A chave pública (`anon`) não precisa trocar; se uma senha de banco foi colada, troca junto. Passos: gerar chaves novas na Bunny, rotacionar as do Supabase da Oxígeno, atualizar `.env.oxigeno.local` e a Vercel, e fazer Redeploy.

**R3. Dependências com falhas (alta).** Depois da atualização do Next restam 5 achados em produção (4 altos, 1 médio): `zod` (usamos a 3.x; a correção está na 4.6.6, uma troca de versão maior que pede migração), `source-map-js` e `semver` (via Next, dependem de uma versão nova do Next), e `deepmerge-ts` e `effect` (só no CLI do Prisma, entram na próxima atualização dele). Nenhum é crítico.

### Médio

**R4. RESOLVIDO (ADR 0035, 2026-12-24): cabeçalhos de segurança.** Ativos: HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e `Content-Security-Policy` bloqueando. Falta trocar `unsafe-inline` por `nonce` (depois) e incluir as origens do pagamento quando ele chegar. Texto original: `next.config.ts` não definia nenhum, faltava `Content-Security-Policy`, `Strict-Transport-Security` (HSTS), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` / `frame-ancestors` e `Permissions-Policy`. A CSP precisa liberar Bunny, YouTube, Vimeo, Supabase Storage e Mercado Pago; fazer em modo «só relatar» primeiro, para não quebrar vídeos.

**R5. RESOLVIDO em 2026-12-23: HTML do conteúdo sanitizado.** `lib/sanitizar-html.ts` (pacote `xss`, sem DOM, roda no servidor e no navegador) filtra o HTML de `RichOrPlain`, `CollapsibleCaption` e `TopicVideoSection` antes de `dangerouslySetInnerHTML`. Lista fechada, escolhida a partir do que existe nos dois bancos (p, strong, em, u, ul, ol, li, h3, h4, a com href): parágrafos, títulos, negrito, itálico, sublinhado, marca-texto, listas, citação, código e links (sempre com `target="_blank"` e `rel="noopener noreferrer"`, só http/https/mailto/relativo). Sai tudo o mais: `<script>`, `<iframe>`, `<img>`, `style`, `on…=`, `javascript:`. Também protege o texto antigo sem HTML que era embrulhado em `<p>` sem escapar. O artigo (ArtigoRenderer) já passa pelo esquema do Tiptap e não usa HTML cru. Novo tag do editor? Incluir em `TAGS_PERMITIDAS`.

**R6. Limite de tentativas: em parte resolvido (ADR 0040).** O IP do aluno é repassado ao Supabase Auth (só vale com `SUPABASE_SECRET_KEY` na Vercel e a opção ligada no painel), para o limite não ser dividido entre todos. CAPTCHA (Turnstile) pronto no código (ADR 0041), **falta ligar** (chaves na Vercel e opção no Supabase). O login tem ainda limite próprio de 5 senhas erradas por e-mail + IP em 15 min (ADR 0044). Falta também limite próprio para busca e quiz, a avaliar quando houver pagamento.

### Baixo

**R7. RESOLVIDO: `allowedOrigins` das Server Actions só inclui `localhost` fora de produção** (`next.config.ts`).

**R8. Texto de erro.** Em várias actions `throw new Error("No autorizado")` é aceitável, mas não foi verificado se algum erro devolve mensagem interna (do Prisma ou do Supabase) ao navegador.

**R9. Versão do Node.** Fixada em `24.x` (`engines` no `package.json`; a Vercel usa esse campo para escolher o runtime). Motivo: a CVE-2026-143945 (falha de memória no `JSON.parse` do V8, nota 9,8, pode derrubar o servidor ou executar código) atinge só o **Node 26.0.0 a 26.15.0** e o Node 27 alpha; o 20, 22 e 24 não são afetados. Não subir para o 26 antes da 26.15.1. A CVE-2026-21717 (negação de serviço por colisão de chaves) atinge o 20 a 25; as correções de versão menor a Vercel aplica sozinha. Conferir em Vercel, Settings, General, Node.js Version, que o valor é 24.x (o campo `engines` tem prioridade quando presente). Ao usar `JSON.parse` em entradas de fora (webhook de pagamento, Fase 12), manter o limite de tamanho do corpo.

---

## 3. A verificar (não dá para confirmar pelo código)

| Item | Onde ver |
|---|---|
| Variáveis da Vercel: segredos só como «Sensitive», sem `NEXT_PUBLIC_` em chave secreta, valores separados por marca | Vercel, Settings, Environment Variables |
| Flags dos cookies de sessão (`httpOnly`, `secure`, `sameSite`) | Navegador, DevTools, Application, Cookies, em produção |
| Backups automáticos de cada banco | Supabase: backup diário só existe nos planos pagos (Pro); ver o plano de cada projeto |
| Monitoramento e alertas de erro | Não há (nenhuma ferramenta configurada). Avaliar Sentry ou os logs da Vercel |
| **2FA** na conta da Vercel (e no Supabase, na Bunny, no GitHub e no e-mail principal): quem entra na conta controla o site, as variáveis e as chaves | Cada serviço, em Account / Security |
| **Plano da Vercel no lançamento:** o Hobby é só para uso pessoal e não comercial (termos da Vercel); para cobrar alunos usar o Pro. Conferir os termos atuais e os limites (tempo das funções, banda) | Vercel, Pricing e termos |
| Região das funções: conferida em 2026-12-23, `iad1` (Hobby permite 1 região), igual à do banco da Oxígeno (`us-east-1`) | Vercel, Settings, Functions |
| Validade do link de nova senha (padrão 1 h, uso único), tempo máximo de sessão e expiração por inatividade (podem exigir plano pago) | Supabase, Authentication, Email / Sessions |
| Política de senha, confirmação de e-mail e CAPTCHA no cadastro | Supabase, Authentication |
| Proteção dos vídeos da Bunny (token de URL, DRM MediaCage, restrição de domínio) | Bunny, biblioteca de cada marca. DRM planejado depois do teste |
| Políticas de acesso do bucket nos dois bancos | Osmo tem a política «Leitura pública de capas»; a Oxígeno não tem nenhuma (os buckets são públicos, então a leitura funciona) |

---

## 4. Antes de vender (Fase 12: pagamento e acesso)

Itens que ainda não existem e que a auditoria completa tem que cobrir:

- **Um aparelho por conta e vídeo com link assinado** ([ADR 0036](decisions/0036-um-aparelho-por-conta-e-video-com-link-assinado.md)): decidido em 2026-12-23, limite de **1 aparelho** para alunos (admin fica de fora). **Sessão: implementada** (login e link do e-mail encerram as outras sessões; trocar a senha encerra as outras; aviso no login). Falta, na Fase 12: Ordem: link assinado da Bunny, limite de sessão no login, encerrar outras sessões ao trocar a senha, depois DRM, desligar MP4/download original e marca d'água.
- **Acesso pago no servidor.** Quem pagou e quem não pagou é decidido no servidor, em cada página e action de conteúdo; nunca só escondendo na tela. Vale também para o vídeo (link direto) e para o PDF.
- **Webhook do Mercado Pago e do Asaas.** Validar a assinatura de cada aviso e a origem; ignorar avisos repetidos (idempotência); nunca liberar acesso com base em dado vindo do navegador.
- **Chaves de pagamento separadas por marca** e fora do repositório.
- **Nenhum dado de cartão no sistema:** o Mercado Pago e o Asaas cuidam disso.
- **Painel de acesso (admin):** registrar quem deu ou tirou acesso, e quando.
- **Privacidade (LGPD na Brasil, Lei 25.326 na Argentina):** que dados guardamos, por quanto tempo, e como o aluno pede para apagar.
- **Duas marcas:** conferir que um token de uma marca nunca vale na outra.

---

## 5. Ordem sugerida

1. ~~R1: atualizar o Next.js~~ (feito). Falta testar em produção.
2. R2: trocar as chaves da Bunny e do Supabase da Oxígeno (passos do usuário; o código só muda se algo estiver fixo).
3. Verificar a lista da seção 3 (pelo painel de cada serviço).
4. R4: cabeçalhos de segurança (feito; CSP bloqueando desde 2026-12-24).
5. ~~R5: sanitizar o HTML~~ (feito).
6. R6: IP repassado ao Supabase (feito); CAPTCHA no código, a ligar (ADR 0041).
7. Fase 12 com a seção 4 como checklist; depois, a auditoria completa.
