# 0041. CAPTCHA (Turnstile) nas telas de conta, conferido no nosso servidor

Data: 2026-12-24. Status: Aceita.

## Contexto

O limite por IP (ADR 0040) não impede tentativas vindas de muitos IPs. O Supabase tem CAPTCHA próprio, mas o código do servidor de Auth (`verifyCaptcha`) o pula quando o pedido traz credencial de administrador, e a chave secreta que passamos a usar muito provavelmente conta como uma. Ligar só no Supabase deixaria as nossas server actions sem proteção.

## Decisão

- Widget Cloudflare Turnstile no login, cadastro, reenvio de confirmação e recuperação de senha (`components/auth/Captcha.tsx`, sempre visível, com o botão desativado até a verificação passar; a versão que só aparecia quando precisava deixava o aluno clicar antes da hora, visto no celular).
- `lib/auth/captcha.ts`: com a chave secreta do Supabase, o nosso servidor confere o token no `siteverify`; sem ela, repassa o token ao Supabase. Nunca os dois, porque o token vale uma vez. Sem resposta do Cloudflare, o envio é recusado.
- O CAPTCHA do Supabase fica ligado para cobrir as chamadas diretas à API com a chave pública.
- Variáveis: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY`. Sem elas, nada muda.
- CSP libera `challenges.cloudflare.com` em `script-src` e `frame-src`.

## Como ligar (a ordem importa)

1. No Cloudflare, criar o widget Turnstile (modo *Managed*) com os domínios `localhost` e os do site.
2. Colocar as duas variáveis no `.env.<marca>.local` e testar.
3. Colocá-las na Vercel e publicar; testar no site.
4. Só então ligar em Supabase → Authentication → Attack Protection, com a mesma *secret key* do Turnstile. Antes disso o login quebraria.

O banco local e o site publicado usam o mesmo projeto do Supabase: ligar a opção vale para os dois.

## Não coberto

Login com Google (quem protege é o Google), confirmação de link de e-mail (o próprio token é a credencial) e troca de senha com sessão aberta.
