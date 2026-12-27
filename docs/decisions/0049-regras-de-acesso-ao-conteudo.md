# 0049 — Regras de acesso ao conteúdo (Oxígeno)

- **Status:** Aceita (tabela e tela «Accesos» prontas; bloqueio ainda não)
- **Data:** 2026-12-27

## Contexto
Hoje toda conta vê todo o conteúdo. Antes de cobrar ([ADR 0029](0029-venda-da-oxigeno-planos-e-pagamento.md)) é preciso controlar o acesso por disciplina.

## Decisão
- O bloqueio vale só na Oxígeno (recurso por marca); a Osmo continua aberta.
- **Amostra grátis:** os temas que o admin marcar. Uma conta sem acesso vê só esses.
- **Conteúdo bloqueado:** aparece com cadeado. O aluno navega por UPs, matérias e nomes dos temas; ao abrir um bloqueado, vê o convite para comprar. O bloqueio é feito no servidor.
- **Liberação manual pelo admin, por e-mail:** o admin informa o e-mail, as disciplinas e a data de vencimento. Quem não tinha nenhum acesso (novo ou excluído antes) sempre recebe um e-mail: o convite para ativar a conta ou, se já a tem, o de «Te invitaron», enviado pelo app via Resend (`lib/email/acceso-liberado.ts`, com disciplina, vencimento e link para criar senha); sem `RESEND_API_KEY` ou em caso de falha, o de senha do Supabase. Em renovação não sai e-mail. O nome informado no acesso preenche a conta que ainda não tem nome, quando o aluno abre o link. É também o caminho dos alunos da Kiwify.
- **Ao vencer:** progresso, conquistas, pastas e planos ficam guardados. Ao renovar, o aluno continua de onde parou.

## Consequências
- O acesso é ligado ao e-mail, para existir antes da conta. Só vale para e-mail confirmado.
- Pagamentos (Mercado Pago, Asaas) usarão a mesma tabela de acessos, com outra origem.
