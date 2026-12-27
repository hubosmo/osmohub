# Gera os modelos de e-mail de autenticação (Supabase → Authentication → Emails → Templates).
# Uso: python supabase/emails/gerar.py  → escreve supabase/emails/<marca>/*.html
# Uma base só (layout em tabelas e estilos embutidos: é o que Gmail e Outlook entendem); cada e-mail muda o texto.
import json
import os

MARCAS = {
    "oxigeno": dict(
        nome="Oxígeno",
        logo="https://trpvvzyccqboexayeejv.supabase.co/storage/v1/object/public/capas/marca/logo-email.png",
        fundo="#0A0E18", cartao="#111726", borda="#263049", cor_texto="#F5F7FB", suave="#A3AEC2", apagado="#657089",
        destaque="#C31036", rodape="Preparación inteligente para Medicina UNR",
    ),
}

EMAILS = {
    "confirmar-cadastro": dict(
        tipo="email",
        assunto="Confirma tu cuenta en {nome}",
        titulo="¡Bienvenido a {nome}!",
        texto="Gracias por registrarte. Confirma tu correo para activar tu cuenta y empezar a estudiar.",
        botao="Confirmar mi cuenta",
        nota="Si no creaste una cuenta en {nome}, puedes ignorar este correo.",
    ),
    "redefinir-senha": dict(
        tipo="recovery",
        assunto="Crea una nueva contraseña para {nome}",
        titulo="¿Olvidaste tu contraseña?",
        texto="Recibimos un pedido para cambiar la contraseña de tu cuenta. Haz clic en el botón para crear una nueva. El enlace vence en una hora.",
        botao="Crear nueva contraseña",
        nota="Si no pediste este cambio, ignora este correo: tu contraseña actual sigue igual.",
    ),
    "trocar-email": dict(
        tipo="email_change",
        assunto="Confirma tu nuevo correo en {nome}",
        titulo="Confirma tu nuevo correo",
        texto="Pediste cambiar el correo de tu cuenta de <strong>{{{{ .Email }}}}</strong> a <strong>{{{{ .NewEmail }}}}</strong>. Confírmalo con el botón de abajo.",
        botao="Confirmar nuevo correo",
        nota="Si no pediste este cambio, ignora este correo y tu cuenta seguirá con el correo actual.",
    ),
    "convite": dict(
        tipo="invite",
        assunto="Te invitaron a {nome}",
        titulo="¡Tu lugar en {nome} está listo!",
        texto="Creamos tu cuenta en la nueva plataforma de {nome}. Haz clic en el botón para activarla y elegir tu contraseña.",
        botao="Activar mi cuenta",
        nota="Si no esperabas esta invitación, puedes ignorar este correo.",
    ),
    "link-magico": dict(
        tipo="email",
        assunto="Tu enlace para entrar a {nome}",
        titulo="Entra a {nome}",
        texto="Usa el botón de abajo para iniciar sesión. El enlace vale una sola vez.",
        botao="Iniciar sesión",
        nota="Si no pediste este enlace, ignora este correo.",
    ),
}

# Link próprio (rota /auth/confirm, ADR 0039): abre em qualquer aparelho. Usa a Site URL do projeto (sem "/" no final).
LINK = "{{{{ .SiteURL }}}}/auth/confirm?token_hash={{{{ .TokenHash }}}}&amp;type="

BASE = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>{assunto}</title>
</head>
<body style="margin:0;padding:0;background-color:{fundo};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:{fundo};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
        <tr>
          <td align="center" style="padding:8px 0 24px;">
            <img src="{logo}" width="280" height="110" alt="{nome}" style="display:block;border:0;width:280px;height:auto;">
          </td>
        </tr>
        <tr>
          <td style="background-color:{cartao};border:1px solid {borda};border-radius:14px;padding:36px 32px;font-family:Montserrat,'Segoe UI',Arial,sans-serif;">
            <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:700;color:{cor_texto};">{titulo}</h1>
            <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:{suave};">{texto}</p>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td align="center" style="border-radius:10px;background-color:{destaque};">
                  <a href="{link}" target="_blank" style="display:block;padding:14px 24px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">{botao} &rarr;</a>
                </td>
              </tr>
            </table>{extra}
            <p style="margin:28px 0 6px;font-size:12px;line-height:1.5;color:{apagado};">Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
            <p style="margin:0 0 24px;font-size:12px;line-height:1.5;word-break:break-all;"><a href="{link}" style="color:{destaque};text-decoration:underline;">{link}</a></p>
            <p style="margin:0;padding-top:20px;border-top:1px solid {borda};font-size:12px;line-height:1.5;color:{apagado};">{nota}</p>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:24px 8px 0;font-family:Montserrat,'Segoe UI',Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:{apagado};">
            {rodape}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
"""

# Segundo botão dos dois convites: quem tem o e-mail no Google entra sem criar senha. O app abre o Google sozinho
# em /login?con=google (um e-mail não consegue iniciar o login por conta própria).
GOOGLE = """
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:12px;">
              <tr>
                <td align="center" style="border-radius:10px;border:1px solid {borda};">
                  <a href="{google}" target="_blank" style="display:block;padding:13px 24px;font-size:15px;font-weight:700;color:{cor_texto};text-decoration:none;border-radius:10px;">Entrar con Google &rarr;</a>
                </td>
              </tr>
            </table>
            <p style="margin:10px 0 0;font-size:12px;line-height:1.5;text-align:center;color:{apagado};">Sin crear contraseña: elige la cuenta de Google con este mismo correo.</p>"""

# Enviado pelo próprio app (Resend), não pelo Supabase: acesso liberado a quem já tem conta (ADR 0049). Sai com a
# mesma base, num JSON que o código preenche (__TEXTO__ e __ENLACE__).
ACESSO_LIBERADO = dict(
    assunto="Te invitaron a {nome}",
    titulo="¡Tu acceso está listo!",
    botao="Entrar a {nome}",
    nota="El enlace vence en una hora; si venció, usa «¿Olvidaste tu contraseña?». Si no esperabas este correo, puedes ignorarlo.",
)

aqui = os.path.dirname(os.path.abspath(__file__))
for marca, m in MARCAS.items():
    campos = {k: v.format(nome=m["nome"]) for k, v in ACESSO_LIBERADO.items()}
    extra = GOOGLE.format(google="__GOOGLE__", **m)
    html = BASE.format(link="__ENLACE__", texto="__TEXTO__", extra=extra, **m, **campos)
    destino = os.path.join(aqui, "..", "..", "src", "lib", "email", f"acceso-liberado.{marca}.json")
    with open(destino, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"assunto": campos["assunto"], "html": html}, f, ensure_ascii=False, indent=2)
        f.write("\n")
for marca, m in MARCAS.items():
    pasta = os.path.join(aqui, marca); os.makedirs(pasta, exist_ok=True)
    linhas = [f"# E-mails de autenticação — {m['nome']}", "",
              "Colar em Supabase → Authentication → Emails → Templates (um por aba). Gerados por `python supabase/emails/gerar.py`.", "",
              "Antes: a **Site URL** (Authentication → URL Configuration) precisa ser o endereço público, sem `/` no final (ADR 0039).", "",
              "| Aba no Supabase | Arquivo | Assunto (Subject) |", "|---|---|---|"]
    abas = {"confirmar-cadastro": "Confirm signup", "redefinir-senha": "Reset password", "trocar-email": "Change email address",
            "convite": "Invite user", "link-magico": "Magic link"}
    for nome_arq, e in EMAILS.items():
        campos = {k: v.format(nome=m["nome"]) for k, v in e.items() if k != "tipo"}
        link = LINK.replace("{{{{", "{{").replace("}}}}", "}}") + e["tipo"]
        extra = GOOGLE.format(google="{{ .SiteURL }}/login?con=google", **m) if nome_arq == "convite" else ""
        html = BASE.format(link=link, extra=extra, **m, **{k: v for k, v in campos.items() if k != "nome"})
        open(os.path.join(pasta, f"{nome_arq}.html"), "w", encoding="utf-8", newline="\n").write(html)
        linhas.append(f"| {abas[nome_arq]} | `{nome_arq}.html` | {campos['assunto']} |")
    open(os.path.join(pasta, "README.md"), "w", encoding="utf-8", newline="\n").write("\n".join(linhas) + "\n")
    print(marca, "ok")
