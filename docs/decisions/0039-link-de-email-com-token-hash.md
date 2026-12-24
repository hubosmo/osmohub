# 0039 — Link de e-mail com `token_hash` (funciona em qualquer aparelho)

**Status:** Aceita (2026-12-24). Falta colar os modelos no painel do Supabase da Oxígeno e testar.

## Contexto

O link dos e-mails (`{{ .ConfirmationURL }}`) voltava com um `code` para `/auth/callback`, que só funciona no navegador que fez o pedido (PKCE guarda um verificador em cookie). Quem se cadastrava no computador e abria o e-mail no celular via erro; na recuperação de senha, não conseguia trocar a senha.

## Decisão

- Rota `GET /auth/confirm?token_hash=…&type=…` com `verifyOtp`. Não depende de cookie. O destino sai do `type` (lista fechada), nunca de parâmetro da URL.
- Os modelos usam `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=…` (`supabase/emails/gerar.py`). A **Site URL** do projeto Supabase precisa ser o endereço público, sem `/` no final (Oxígeno: `https://www.oxigenocurso.com`). Não usa a lista de Redirect URLs, e vale também para o convite feito pelo painel.
- `/auth/callback` continua (links antigos, login com Google e marcas com o modelo padrão do Supabase).

## Consequências

- Os links dos modelos apontam sempre para a Site URL: pedido feito no `localhost` também abre no site publicado (mesmo banco).
- A Osmo ainda não tem modelos próprios; continua no fluxo antigo até ganhar os dela.
- Alguns antivírus de e-mail (Outlook) abrem o link sozinhos e gastam o token. Já acontecia com o link antigo. Se aparecer, pôr uma página com botão «Continuar» antes do `verifyOtp`.
