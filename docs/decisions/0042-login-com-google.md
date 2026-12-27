# 0042. Entrar e cadastrar com Google

Data: 2026-12-24. Status: Aceita.

## Contexto

O botão «Entrar con Google» estava nas telas de login e cadastro sem nenhuma ação, e o provedor desligado no Supabase.

## Decisão

- `AuthGoogleOption` chama `signInWithOAuth` no navegador; a volta passa por `/auth/callback`, que aplica um aparelho por conta (ADR 0036) e cria a linha em `users`.
- O botão só aparece com `NEXT_PUBLIC_LOGIN_GOOGLE=1`, para um deploy sem o provedor configurado não mostrar um botão que falha.
- O mesmo botão serve para cadastro: o Supabase cria a conta no primeiro acesso. Sem caixa de aceite, o texto abaixo do botão informa que continuar aceita os termos e a privacidade.
- Não passa pelo CAPTCHA (ADR 0041): quem confere a pessoa é o Google.

## Como ligar (por marca)

1. Google Cloud → Google Auth Platform: tela de consentimento (externa) e cliente OAuth do tipo *Web application*, com o redirect `https://<projeto>.supabase.co/auth/v1/callback`.
2. Supabase → Authentication → Providers → Google: ligar e colar o Client ID e o Client Secret.
3. Supabase → Authentication → URL Configuration → Redirect URLs: `https://<domínio>/auth/callback**` e `http://localhost:3001/auth/callback**`.
4. `NEXT_PUBLIC_LOGIN_GOOGLE=1` no `.env.<marca>.local` e na Vercel, e publicar.
5. Para a tela do Google mostrar o nome e o logo da marca (em vez de `<projeto>.supabase.co`): verificar o domínio no Search Console (TXT no DNS, não apagar), preencher em Branding nome, logo, página inicial, `/privacidad`, `/terminos` e o domínio autorizado, publicar o app em Público-alvo e verificar a marca. Na Oxígeno passou em 2026-12-25, mantendo o redirect no `supabase.co`.

## Convites por e-mail (2026-12-27)

O convite (modelo do Supabase) e o «acceso liberado» (Resend) têm um segundo botão, «Entrar con Google», que leva a `/login?con=google`; a tela de login abre o Google sozinha. O Supabase junta a conta do Google à conta convidada quando o e-mail é o mesmo. Com outro e-mail do Google nasce uma conta sem o acesso liberado.
