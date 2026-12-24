# 0040. O IP do aluno vai para o Supabase Auth

Data: 2026-12-24. Status: Aceita.

## Contexto

O Supabase Auth limita tentativas por IP (cadastro, recuperação e reenvio: 30 a cada 5 min; login e renovação: 150 a cada 5 min, rajada de 30). No Osmo essas chamadas saem do servidor (server actions e `proxy.ts`), então o limite valia para o IP da Vercel: todos os alunos dividiam a mesma cota, e uma pessoa insistindo podia bloquear as demais. A conclusão vem do código e da documentação; não foi medida nos logs.

## Decisão

- `lib/auth/acesso-auth.ts` escolhe a chave e o cabeçalho `Sb-Forwarded-For`. O Supabase só aceita esse cabeçalho com **chave secreta** (`sb_secret_…`) e com **Authentication → Rate Limits → Enable IP address forwarding** ligado.
- Variável nova, opcional: `SUPABASE_SECRET_KEY` (só no servidor). Sem ela, tudo funciona como antes, com a chave pública.
- A chave secreta ignora o RLS, por isso só é usada em `supabase.auth.*`: `createAuthClient()` em `lib/supabase/server.ts` e o cliente do `proxy.ts`. Dados e Storage continuam com `createClient()`.
- O IP vem de `x-real-ip` ou do primeiro valor de `x-forwarded-for`, que a Vercel reescreve.
- Limite atingido (429) mostra «Hiciste demasiados intentos…». Em `/auth/confirm` a pessoa fica na página, sem a mensagem de link vencido.

## Consequências

- Uma chave secreta errada derruba login e sessões: testar localmente antes de colocar na Vercel.
- Alunos no mesmo Wi-Fi dividem um IP. Se uma turma se cadastrar junta, aumentar o limite no painel.
- Isto não é proteção contra senha adivinhada a partir de vários IPs. Falta o CAPTCHA (Turnstile), e ele precisa estar no código antes de ser ligado no Supabase.
