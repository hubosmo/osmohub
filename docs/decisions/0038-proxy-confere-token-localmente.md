# 0038 — O proxy confere o token localmente; a sessão é confirmada nos layouts

**Status:** Aceita e medida em produção (2026-12-23).

## Contexto

Depois da migração para `proxy.ts` (ADR 0037), o `auth.getUser` do proxy continuou entre **154 e 622 ms** por página em produção (`PERF_LOG=1`), contra 166 a 588 ms antes. Mover o arquivo para o Node.js não ajudou: o custo é a chamada de rede ao Supabase Auth em si, feita **duas vezes** por página (no proxy e na sessão da página, 116 a 148 ms). Todo o resto da página do tema (banco e montagem) leva uns 200 ms.

## Decisão

- **Proxy, a cada página:** `getClaims()` no lugar de `getUser()`. Os dois projetos (Osmo e Oxígeno) assinam os tokens com chaves assimétricas (ES256, conferido em `/auth/v1/.well-known/jwks.json`), então a assinatura é conferida localmente, com a chave pública em memória. Só vai à rede para renovar um token vencido. Sem token válido, manda ao login (falha fechada). Se a chave não puder ser usada, o próprio Supabase volta a chamar o `getUser`.
- **Proxy, no máximo uma vez por minuto por sessão:** confirma no Supabase (`getUser`, rede) que a sessão ainda existe e guarda um cookie `sessao_verificada` (`sessao_id.carimbo.HMAC`, `lib/auth/sessao-verificada.ts`, chave do HMAC = `SUPABASE_SERVICE_ROLE_KEY`). Enquanto o cookie é desta sessão, válido e com menos de 60 s, o proxy não vai à rede. A assinatura impede o aluno de forjar o cookie para pular a checagem. Se o Supabase recusa (4xx) um token de assinatura válida, a sessão foi encerrada no servidor: login com `?motivo=sesion-cerrada` e aviso «Tu cuenta se abrió en otro dispositivo». Falha de rede só manda ao login.
- **Layouts e páginas** (`(student)`, `(quiz)`): `exigirSessao()` / `getSessionUser()` (`lib/auth/session.ts`) leem o usuário do próprio token com `getClaims` (local, uma vez por requisição, com `cache`); sem token válido, login. Até 2026-12-23 eles chamavam `getUser` (rede, ~180 ms por página); como o proxy já confirma a sessão na rede a cada minuto, a chamada era redundante. `email_confirmed_at` não vem no token: o único uso (plano B de `isAdminUser` com o banco fora do ar) passa a negar.
- Server actions continuam validando na rede (`getSessionUser`, `requireAdmin`).

**Por que não só nos layouts:** a primeira versão deixava a confirmação só nos layouts. Em teste, a sessão encerrada só caía ao abrir um tema: numa navegação por link, o Next não executa o layout de novo, só a página nova (o tema caía porque salva o último tema visto e isso recarrega o layout). O proxy roda em toda navegação, por isso a confirmação voltou para ele, espaçada por minuto. Também em teste: o código de erro do Supabase nem sempre era `session_not_found`, por isso qualquer recusa 4xx com token válido conta como sessão encerrada. E em produção: quando o token já venceu, a renovação é recusada («Refresh Token Not Found») e o Supabase devolve só «sem sessão», sem código; por isso o proxy também mostra o aviso quando havia cookie de sessão (`sb-*-auth-token`) e ele não vale mais. Sem cookie (nunca entrou, ou saiu pelo botão, que apaga o cookie), não há aviso.

## Consequências

- Uma chamada de rede ao Supabase por minuto por aluno no proxy, em vez de uma por página.
- A regra de um aparelho por conta (ADR 0036) continua: o aparelho antigo cai **em até 1 minuto**, no primeiro clique, em qualquer página. O `redirectTo` é preservado.
- **Regra nova:** se a `SUPABASE_SERVICE_ROLE_KEY` faltar, o cookie não é criado e o proxy confirma na rede em toda página (mais lento, mas seguro).

## Verificação (local, 2026-12-23)

Sem login, com cookie inválido e com token forjado (formato válido, `kid` real do projeto, assinatura falsa): todas as rotas protegidas responderam 307 para o login. Cookie assinado: cookie de outra sessão, carimbo alterado, assinatura alterada e vencido foram recusados. Falta testar com login real: aluno, admin e sessão encerrada em dois navegadores (o aviso precisa aparecer). Em produção: medir `proxy: auth.getClaims` com `PERF_LOG=1` (esperado: poucos ms).

## Resultado em produção (2026-12-23)

- `proxy: auth.getClaims`: 0 a 8 ms (era 154 a 622 ms com `getUser`). `sessao: auth.getClaims`: 8 ms (era 116 a 181 ms).
- Espera do servidor no tema: 0,50 a 0,62 s (era 0,75 a 1,1 s antes desta mudança e 1,08 a 1,65 s no início do dia).
- Testado com login real: aluno, admin, quiz e sessão encerrada em dois navegadores (o aparelho antigo cai no login com o aviso).
- Nos logs, quando uma sessão é encerrada aparecem várias linhas `[auth] sessão recusada pelo Supabase: sem código (400)` no mesmo segundo: são os links do menu pré-carregados pelo Next, cada um confirmando a sessão. O «sem código (400)» é o `session_not_found` do servidor, que a biblioteca do Supabase converte em `AuthSessionMissingError`. Também aparece `Refresh Token Not Found` quando a sessão cai com o token já vencido. Ambos são esperados.
