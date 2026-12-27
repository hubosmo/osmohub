# 0051. Pagamentos: Mercado Pago (pesos) e Asaas (Pix)

Data: 2026-12-28. Status: Aceita (em construção). Complementa o ADR 0029 (planos e preços) e o 0049 (acessos).

## Decisão

- O filtro de moeda do carrinho escolhe o provedor: **pesos → Mercado Pago**, **reales → Asaas (Pix)**.
- Mensal no Mercado Pago é assinatura (débito automático); semestral e anual são pagamento único (Checkout Pro). No Asaas, conta de pessoa física: mensal é um Pix gerado a cada mês.
- Cada compra vira uma linha em `pagos` antes de ir ao provedor; o `id` dela é a `external_reference`. O preço sai de `MARCA.portada.precos` no servidor, nunca do navegador.
- **Quem libera o acesso é o servidor, depois de conferir o pagamento na API do provedor** (`lib/pagos/confirmar.ts`). Os dois caminhos que chegam lá, o aviso (`/api/pagos/mercadopago`) e a página de volta (`/planes/pago`), dão o mesmo resultado. Parâmetros da URL de volta não valem como prova.
- A liberação acontece uma vez só (`aplicado_em`, numa transação). Os meses são somados a partir do acesso que ainda vale, de qualquer origem, numa linha de `accesos` com `origem = "pago"`.
- Valor menor ou outra moeda: o pagamento fica como `revisar` e não libera nada.
- Avisos do Mercado Pago: a assinatura `x-signature` é conferida quando `MERCADOPAGO_WEBHOOK_SECRET` existe (HMAC-SHA256 de `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`). Mesmo sem ela, nada é liberado sem a confirmação na API.
- **Compra pela página inicial:** o botão do carrinho público («Pagar» em pesos, «Comprar» em reais) sempre leva ao cadastro com `redirectTo=/planes?materias=<slugs>&plazo=…&moneda=…` (`enlaceAlPago`, em `lib/planes.ts`): na página inicial só está quem não entrou. A compra exige conta, porque o acesso fica no e-mail dela: quem não entrou passa pelo login (o proxy guarda a página com a busca em `redirectTo`) ou pelo cadastro, e chega ao Planes com o carrinho montado. O destino passa pelo login com senha, pelo Google (`next` do `/auth/callback`) e pela confirmação do e-mail (`destino_inicial` nos dados da conta, gravado no cadastro e apagado ao confirmar: o link do e-mail abre o site publicado e pode ser aberto em outro aparelho). Tudo passa por `safeInternalPath`.
- **Débito automático mensal** (Suscripciones, `/preapproval` sem plano, status `pending`): o Mercado Pago só aprova a cobrança se `payer_email` for o e-mail da conta dele que paga, então o aluno confirma esse e-mail antes (vem preenchido com o da conta da plataforma). A assinatura fica em `suscripciones`; cada cobrança aprovada vira uma linha em `pagos` (`referencia = "ap:<id>"`, única) e soma um mês. Cobrança que falha não tira nada: o acesso só não é renovado. Uma assinatura vigente por aluno. Cancelar (botão em «Tu suscripción», sem perguntar motivo) para as cobranças na hora e o acesso vale até o fim do que já foi pago. Eliminar a conta cancela o débito antes; se o Mercado Pago não confirmar, a conta não é apagada.
- `pagos` não tem relação com `users` e não é apagada com a conta: é o comprovante da venda.

## Variáveis

`MERCADOPAGO_ACCESS_TOKEN` (de teste ou de produção) e `MERCADOPAGO_WEBHOOK_SECRET`. Sem o token, o carrinho continua com o pedido pelo WhatsApp. Os endereços de volta e de aviso só são enviados com `NEXT_PUBLIC_APP_URL` em HTTPS: no computador de quem desenvolve o aviso não chega.

## Feito / pendente

- [x] Tabela `pagos`, liberação automática, pagamento único em pesos, aviso e página de volta.
- [x] Compra pela página inicial, passando pelo login ou cadastro.
- [ ] Passar de `/checkout/preferences` para a API de Orders (`POST /v1/orders`, aviso do tipo `order`): o Mercado Pago marca a de preferências como descontinuada, sem data publicada.
- [x] Mensal no Mercado Pago (débito automático) e cancelar na Planes.
- [ ] Asaas: Pix único e mensal (provavelmente com CPF do aluno).
- [ ] Reembolso e contracargo: hoje só mudam o status do pagamento; o acesso é tirado à mão em Accesos.
- [ ] Botões de arrependimento e de baixa (Disposição 954/2025).
