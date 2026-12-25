# 0043. Páginas de termos e privacidade

Data: 2026-12-24. Status: Aceita (texto em rascunho).

## Contexto

O cadastro pedia para aceitar termos e privacidade em `/terminos` e `/privacidad`, que davam 404. O Google também exige a página de privacidade para verificar a marca.

## Decisão

- Texto em `lib/legal/` (dados), moldura em `components/marketing/PaginaLegal.tsx`, rotas públicas em `app/(marketing)/`. O nome e os contatos vêm de `lib/brand.ts`.
- Lei argentina (25.326 de dados pessoais, 11.723 de propriedade intelectual, defesa do consumidor), para as duas marcas.
- Cobrem o que ainda vai existir (pagamento, marca d'água) em forma condicional.

## O que os textos prometem e o sistema precisa cumprir

- **Eliminar conta e dados em 5 dias úteis, a pedido.** Hoje é manual, e não há script: criar antes do primeiro pedido (as relações de `users` não têm cascata).
- Entregar cópia dos dados em 10 dias corridos.
- Arrependimento de 10 dias quando houver venda, com um botão visível no site.

## Pendências

Revisão por advogado antes de cobrar; nome ou razão social e CUIT do responsável; e-mail de contato da Osmo (o da Oxígeno já está em `lib/brand.ts`); registro da base de dados na AAIP; confirmar se a Osmo usa a mesma lei.
