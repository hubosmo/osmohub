# 0036 — Um aparelho por conta e vídeo com link assinado

**Status:** Aceita. A parte de sessão está implementada (2026-12-23); o vídeo com link assinado fica para a Fase 12, junto com o acesso pago.

## Contexto

Hoje o mesmo login funciona em quantos aparelhos quiserem, a sessão praticamente não expira e o endereço do vídeo da Bunny fica no banco, aberto a quem o conhecer. Com a venda, isso permite compartilhar o login e repassar o link do vídeo.

## Decisão

- **Um aparelho por conta.** Ao entrar, o servidor encerra as outras sessões do aluno (apaga as linhas dele em `auth.sessions`, menos a nova). Como a sessão é confirmada no servidor a cada página (`getUser()`; desde o ADR 0038 isso acontece nos layouts protegidos, e não mais no proxy), o aparelho antigo sai na hora e vê um aviso em espanhol («Iniciaste sesión en otro dispositivo»). Regras:
  - Vale para alunos. O papel ADMIN fica de fora, para o time poder testar em mais de um navegador.
  - O limite vale por login, não por aba: várias abas do mesmo navegador compartilham a sessão e continuam funcionando.
  - Trocar a senha encerra todas as outras sessões (`signOut({ scope: "others" })`).
- **Vídeo com link assinado.** O endereço do vídeo deixa de ser entregue como está: o servidor gera, para quem tem acesso, o link do player da Bunny com token e expiração curta (horas), e a biblioteca passa a aceitar só esse token e só o nosso domínio.
- **Camadas seguintes**, depois do link assinado: DRM (MediaCage, já planejado), desligar na Bunny o MP4 e o download do arquivo original, e marca d'água discreta com o nome ou e-mail do aluno. Nada disso impede gravar a tela; o objetivo é barrar o download comum e o compartilhamento do link.

## Consequências

- Quem usa celular e computador precisa entrar de novo ao trocar de aparelho. É o preço do limite de 1; se gerar muito atrito, subir para 2 muda só o número de sessões mantidas.
- Mexe em `auth.sessions`, uma tabela do Supabase: ao implementar, testar nos dois bancos e conferir que o acesso do banco ao schema `auth` está liberado.
- O link do vídeo expira: a página precisa gerar um novo ao abrir, e o rastreamento de progresso (postMessage do player) continua igual.
- Ajustar os prazos de link de senha e de inatividade no painel do Supabase é independente disto (docs/seguranca.md, seção 3).
