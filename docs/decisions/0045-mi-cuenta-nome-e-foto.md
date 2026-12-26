# 0045. Página «Mi cuenta», nome escolhido pelo aluno e foto do Google

Data: 2026-12-25. Status: Aceita.

## Contexto

O item «Mi perfil» do menu não fazia nada. O aluno não tinha onde mudar o nome, a senha ou pedir a exclusão da conta que a página de privacidade promete (ADR 0043).

## Decisão

- Página `/mi-cuenta`: perfil, segurança, preferências, ajuda e «Mis datos».
- O nome escolhido vai em `user_metadata.nombre` (e em `users.nome`). Não usa `full_name` porque o Google o reescreve a cada login. Quem exibe o nome usa `nombreDelUsuario` (`lib/perfil.ts`).
- A foto vem do token (`avatar_url` do Google), sem gravar no banco, e só se o endereço for `lh3.googleusercontent.com`, liberado em `img-src`. Sem foto, iniciais.
- Nome e foto são só para exibir: o usuário pode alterar o próprio metadata.
- A exclusão é um **pedido** por e-mail ou WhatsApp; nada é apagado sozinho.
- «Cambiar contraseña» leva a `/redefinir-senha` e não aparece para quem só usa Google.

## Pendente

Ferramenta para excluir um aluno e seus dados (prazo de 5 dias úteis, ADR 0043). Pedir a senha atual antes de trocar. Foto própria, dados de estudo e assinatura.
