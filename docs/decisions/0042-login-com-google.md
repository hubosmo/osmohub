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
