# E-mails de autenticação — Oxígeno

Colar em Supabase → Authentication → Emails → Templates (um por aba). Gerados por `python supabase/emails/gerar.py`.

Antes: a **Site URL** (Authentication → URL Configuration) precisa ser o endereço público, sem `/` no final (ADR 0039).

| Aba no Supabase | Arquivo | Assunto (Subject) |
|---|---|---|
| Confirm signup | `confirmar-cadastro.html` | Confirma tu cuenta en Oxígeno |
| Reset password | `redefinir-senha.html` | Crea una nueva contraseña para Oxígeno |
| Change email address | `trocar-email.html` | Confirma tu nuevo correo en Oxígeno |
| Invite user | `convite.html` | Te invitaron a Oxígeno |
| Magic link | `link-magico.html` | Tu enlace para entrar a Oxígeno |
