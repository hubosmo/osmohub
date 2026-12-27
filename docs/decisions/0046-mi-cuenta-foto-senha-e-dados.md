# 0046. «Mi cuenta»: foto própria, senha atual obrigatória e download dos dados

Data: 2026-12-25. Status: Aceita.

## Contexto

Segunda versão da página (ADR 0045). A foto enviada não pode pesar no Storage, e trocar a senha não podia continuar sem pedir a atual.

## Decisão

**Foto**

- O navegador recorta no centro, reduz para 256×256 e converte para WebP (JPEG onde não há WebP). Fica em torno de 6 KB. O original não sai do aparelho.
- O servidor confere sessão, tamanho (máximo 150 KB) e os primeiros bytes. Um arquivo por usuário em `capas/avatares/<id>`.
- O endereço vai em `user_metadata.foto` e `users.avatar_url`, e só é aceito se for da pasta de avatares. O bucket é público.

**Senha**

- Em «Mi cuenta» a troca exige a senha atual, conferida num cliente descartável (`lib/auth/conferir-senha.ts`). Erros contam no limite do login (ADR 0044). Os outros aparelhos saem. A senha atual também é conferida ao sair do campo (`comprobarContrasenaAction`), no mesmo limite, e os campos têm o olho para mostrar.
- `/redefinir-senha` só aceita quem acabou de vir do link de recuperação: o callback e a confirmação do link (`/auth/confirm`, [ADR 0039](0039-link-de-email-com-token-hash.md)) gravam um cookie assinado, válido por 30 minutos (`gravarMarcaDeRecuperacao`; todo caminho novo até essa tela tem de chamá-la). Antes, qualquer sessão aberta trocava a senha sem saber a atual.
- Isso protege o nosso site. Quem tiver o token da sessão ainda pode chamar a API do Supabase direto; só a opção do painel que exige a senha atual fecha isso.

**Excluir conta**

- O próprio aluno apaga, na hora e sem volta: aviso, depois a senha atual (quem só usa Google escreve ELIMINAR). Conta de ADMIN não.
- Ordem: foto, dados no banco, e por último o login. Se falhar no meio, o aluno ainda entra e repete.
- Substitui o pedido por e-mail ou WhatsApp da ADR 0045.

**Download**

- `/mi-cuenta/datos` entrega um JSON com perfil, progresso, tentativas e pastas do usuário da sessão.

**Estudo (retirado)**

- O quadro de ano de ingresso, meta e parciais saiu antes de publicar. Parciais e finais devem ir para um calendário, numa página própria ou em «Mi progreso», a desenhar depois.
- A tabela `perfiles_estudio` já existe nos dois bancos e fica sem uso até lá.

## Pendente

- **Excluir conta e cancelar assinatura** (obrigatório antes de vender): `eliminarCuentaAction` precisa primeiro cancelar a cobrança recorrente no provedor de pagamento e só apagar os dados depois da confirmação; se o cancelamento falhar, não apagar e avisar. Cancelar a assinatura não apaga a conta.
