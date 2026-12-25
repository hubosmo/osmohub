# 0044. Limite próprio de senhas erradas no login

Data: 2026-12-25. Status: Aceita.

## Contexto

O Supabase limita o login por IP (ADR 0040), mas é folgado contra quem tenta adivinhar a senha de uma conta. O CAPTCHA (ADR 0041) continua ligado; este limite é uma segunda barreira e vale mesmo se o CAPTCHA for desligado.

## Decisão

- 5 senhas erradas para o mesmo e-mail, vindas do mesmo IP, bloqueiam essa combinação por 15 minutos. A janela de contagem também é de 15 minutos, a partir da primeira.
- A chave é e-mail **e** IP: contar só por e-mail deixaria alguém bloquear a conta de um colega.
- Tabela `tentativas_login`, com o hash SHA-256 de `e-mail|IP` (nem um nem outro ficam guardados), RLS ligado e sem acesso pelas roles públicas.
- A tentativa é contada **antes** de conferir a senha, num único comando, para pedidos simultâneos não passarem do limite. Senha certa apaga a contagem; falha que não testou a senha (servidor fora, limite do Supabase) é devolvida.
- Se o banco falhar, o login segue (fica só o limite do Supabase).

## Não coberto

Quem chama a API do Supabase direto, com a chave pública, não passa por aqui. Quem usa vários IPs ganha 5 tentativas em cada um. Cadastro, reenvio e recuperação de senha continuam só com o CAPTCHA e o limite do Supabase. Login com Google não usa senha nossa.

## Consequências

- A migration `20261225120000_tentativas_login` precisa estar nos dois bancos. Sem a tabela o login funciona, mas sem este limite.
- Para liberar alguém antes dos 15 minutos: apagar as linhas de `tentativas_login` (a chave não diz de quem é) ou esperar.
