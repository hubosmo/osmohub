# Osmo e Oxígeno — guia de operação

O mesmo repositório publica duas plataformas. A decisão e o porquê estão no [ADR 0019](decisions/0019-duas-marcas-mesmo-codigo.md); este guia é o lado prático: o que cada uma tem, como rodar, como publicar e o que fazer a cada mudança.

| | Osmo | Oxígeno |
|---|---|---|
| Público | Ciências da saúde (Argentina), várias carreiras | Curso preparatório para Medicina UNR (antes na Kiwify) |
| `NEXT_PUBLIC_BRAND` | `osmo` (padrão, pode ficar sem definir) | `oxigeno` |
| Supabase | projeto da Osmo (`gezuui…`, `ca-central-1`) | projeto próprio (`trpvvzyccqboexayeejv`, `us-east-1`) |
| Vercel | projeto atual (deploy do `master`) | projeto `oxigeno` (conta própria, mesmo repositório): https://oxigeno-black.vercel.app |
| Domínio | — | `oxigenocurso.com` (hoje aponta para a plataforma antiga) |
| E-mail | SMTP padrão do Supabase | Resend, `no-reply@oxigenocurso.com` |
| Vídeo | biblioteca Bunny da Osmo | biblioteca Bunny própria, a criar |
| Local | `npm run dev` → porta 3000, `.env` / `.env.local` | `npm run dev:oxigeno` → porta 3001, `.env.oxigeno.local` |

Os dados nunca se misturam: alunos, conteúdo, arquivos e vídeos de cada marca ficam no banco, no Storage e no Bunny dela. O que é compartilhado é só o código.

## Regras do dia a dia

- **Toda mudança no código vale para as duas** no mesmo push. Não existe cópia de componente por marca.
- **O que muda de uma marca para a outra fica em `src/lib/brand.ts`** (nome, textos, fundos do login, nomes dos níveis, recursos ligados). Componentes leem `MARCA`; nunca escrever "Osmo" ou "Oxígeno" direto no código.
- **Cores por CSS:** blocos `:root[data-brand="oxigeno"]` em `globals.css` redefinem os mesmos tokens. Nenhum componente escolhe cor pela marca.
- **Algo só para uma marca** entra como campo ou recurso em `lib/brand.ts` (ex.: `recursos.corPorCurso`), e o componente consulta esse campo.
- **Nomes dos níveis:** na Oxígeno, Curso = Disciplina, Disciplina = UP, Área = Área, Tema = Tema (`MARCA.niveis`). Em texto novo, nunca escrever "curso", "materia", "unidad" ou "tópico": usar `nomeDoNivel()` / `novoNivel()` de `lib/brand.ts`.

## Mudou o schema (migration nova)

A migration tem que ir para **os dois bancos**, sempre com aprovação (ADR 0012):

1. Gerar contra o banco local: `npm run db:migrate`.
2. Osmo: `npm run db:deploy` (usa `.env`).
3. Oxígeno: `npm run db:status:oxigeno` para ver o que falta, depois `npm run db:deploy:oxigeno` (usa `.env.oxigeno.local`).

Nunca `db push` nem `migrate dev` em nenhum dos dois Supabase. Uma tabela nova precisa de RLS ligado e sem acesso de `anon`/`authenticated` nos dois (ADR 0011).

## Variáveis de ambiente por deploy

As mesmas de `src/lib/env.ts`, com os valores de cada marca:

- `NEXT_PUBLIC_BRAND` (`oxigeno` só no projeto da Oxígeno)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY` (opcional, ADR 0040)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (CAPTCHA, ADR 0041)
- `NEXT_PUBLIC_LOGIN_GOOGLE=1` (botão do Google, ADR 0042)
- `DATABASE_URL` (pooler, porta 6543, `pgbouncer=true`) e `DIRECT_URL` (porta 5432)
- `NEXT_PUBLIC_APP_URL` (endereço público do site: é para onde apontam os links dos e-mails)
- `BUNNY_STREAM_API_KEY`, `BUNNY_CDN_HOSTNAME` (da biblioteca da marca)

Os arquivos `.env*` ficam fora do Git. As chaves da Oxígeno foram coladas num chat durante a configuração: **trocar (rotacionar) antes do lançamento**.

## Publicar a Oxígeno

1. [x] **Vercel:** projeto criado (2026-12-06) importando o mesmo repositório, com as variáveis acima. Endereço provisório: https://oxigeno-black.vercel.app. Cada push no `master` publica as duas marcas.
2. **Supabase da Oxígeno → Authentication → URL Configuration:** Site URL = endereço público (hoje `https://oxigeno-black.vercel.app`, depois `https://oxigenocurso.com`); Redirect URLs com `<endereço>/**` e `http://localhost:3001/**`. Ao trocar de endereço, mudar também `NEXT_PUBLIC_APP_URL` na Vercel e fazer Redeploy.
3. [x] **Domínio `oxigenocurso.com`** (registrado na DonWeb; 2026-12-22): ligado ao projeto `oxigeno` da Vercel. A raiz redireciona (308) para `https://www.oxigenocurso.com`, que é o endereço oficial. Os nameservers continuam sendo os da Vercel (`ns1`/`ns2.vercel-dns.com`) e a zona DNS fica na **conta antiga da Vercel** ("Hubble's projects", projeto `extension-oxi`, já sem uso), em Domains → `oxigenocurso.com` → DNS Records. Lá estão os TXT `_vercel` da verificação de propriedade. **Não excluir essa conta nem o domínio dela** (em 2026-12-25 a ação Move para a conta do projeto mostrou "Moved", mas o domínio continuou na antiga); para sair dela, trazer o DNS de volta para a DonWeb (criar zona lá) e trocar os nameservers. Na zona estão os registros do Resend que **verificam o envio de e-mails** (`send` TXT e MX, `resend._domainkey` e `_dmarc`): a Oxígeno envia como `Oxígeno <no-reply@oxigenocurso.com>` (testado em 2026-12-22 com a recuperação de senha). **Não apagar esses registros**; ao mover o DNS para a DonWeb, recriar os quatro lá.
4. **Bunny:** criar a biblioteca da Oxígeno e configurar as variáveis.
5. **Alunos da Kiwify:** convidar pelo Supabase (modelo "Invite user" já pronto).

## E-mails de autenticação

- Modelos em `supabase/emails/<marca>/`, gerados por `python supabase/emails/gerar.py`. Para mudar texto ou cores, editar o gerador e gerar de novo; depois colar cada arquivo em Supabase → Authentication → Emails → Templates (tabela de arquivo e assunto no `README.md` da pasta).
- Os links usam `/auth/confirm` (ADR 0039): a **Site URL** do Supabase precisa ser `https://www.oxigenocurso.com`, sem `/` no final.
- O logo do e-mail é `public/oxigeno/logo-email.png`, publicado no bucket `capas` em `marca/logo-email.png`. Para trocar, subir por cima no mesmo caminho (os modelos não mudam).
- SMTP da Oxígeno: `smtp.resend.com`, porta 465, usuário `resend`, senha = chave "Sending access" do Resend (colada só no Supabase). No Resend, o espaço é o **oxigenocurso**.

## Identidade da Oxígeno

- Arquivos em `public/oxigeno/`: logos SVG, ícone e fundos (`sistema-*.webp`, escuro e claro, computador e celular). Login: `login-{pc,mobile}-{escuro,claro}.webp` (a abertura usa `login-mobile-escuro`). Sistema: `sistema-*.webp`. Os `.png` "fundo login ..." e "fundo sistema ..." são a fonte.
- Fundo do sistema (só `/dashboard`, `/cursos` e a seção `/cuestionarios`, por tema e computador/celular): `sistema-pc.webp`, `sistema-mobile.webp`, `sistema-claro-pc.webp`, `sistema-claro-mobile.webp`, ligados em `lib/brand.ts` (`dashboard`) e desenhados por `DashboardFundo`. Computador 1920 × 1080, celular 1080 × 1920, sempre WebP. Subir as imagens **nítidas**: o desfoque é feito em `DashboardFundo` (`DESFOQUE_PX`).
- O logo do topo escreve embaixo do "o₂" o nome do nível que deu a cor (ex. "biología").
- Título da disciplina como nas capas (`TituloCapa`): nome de cima em minúsculas, o de baixo em maiúsculas, fonte New Era Casual Bold em `src/fonts/` (conferir a licença de uso na web).
- Logo em contornos (`src/components/brand/oxigeno-contornos.ts`, gerado da fonte New Era Casual Bold), animado em `OxigenoLogo`.
- Botões de ação em pílula com a fonte das capas; menus e buscas em pílula (ADR 0026).
- Login: ondas no canto e linha com átomo de oxigênio (`OxigenoDecor.tsx`), véu na tela inteira.
- Cor por nível: a `cor_destaque` da disciplina, da UP e da área substitui `--accent`; vale a mais específica (área > UP > disciplina), inclusive dentro dos temas.

## Pendências da Oxígeno

Ver a Fase 12 do [guia de construção](guia-construcao.md): botão "Duplicar tema", pagamentos (Mercado Pago) e a publicação acima.
