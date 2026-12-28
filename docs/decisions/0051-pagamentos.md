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
- **Pix em reais (Asaas)**, em qualquer prazo: o mensual é um Pix de 1 mês, renovado comprando de novo (sem débito automático). O aluno informa o CPF de quem paga, porque o Asaas exige o CPF do cliente; o CPF fica só no Asaas (cliente buscado pelo CPF, ou criado, com as notificações do Asaas desligadas), nunca no nosso banco. O valor em reais é calculado no servidor (`Math.ceil(pesos / cotação do dia)`) e fica travado na cobrança e em `pagos.valor`. A cotação usada ainda não é guardada à parte (pediria migration).
- O QR e o copia e cola aparecem numa janela no próprio site (`PagarConPix`), que pergunta a cada 5 s, por até 20 min, se o Pix caiu (`estadoDoPix`, que confere a cobrança na API do Asaas). O aviso `/api/pagos/asaas` faz o mesmo, então fechar a janela e pagar depois também libera. Status do Asaas: RECEIVED e CONFIRMED liberam; vencida (OVERDUE) continua «pendiente», porque o QR ainda pode ser pago; estorno vira «reembolsado» e chargeback «contracargo».
- Avisos do Asaas: o token configurado no webhook chega no cabeçalho `asaas-access-token` e é conferido quando `ASAAS_WEBHOOK_TOKEN` existe. Mesmo sem ele, nada é liberado sem a confirmação na API.

## Variáveis

`MERCADOPAGO_ACCESS_TOKEN` (de teste ou de produção) e `MERCADOPAGO_WEBHOOK_SECRET`. Sem o token, o carrinho continua com o pedido pelo WhatsApp. Os endereços de volta e de aviso só são enviados com `NEXT_PUBLIC_APP_URL` em HTTPS: no computador de quem desenvolve o aviso não chega.

`ASAAS_API_KEY` (`$aact_hmlg_…` usa o sandbox, `$aact_prod_…` a produção; o código escolhe o endereço pela chave) e `ASAAS_WEBHOOK_TOKEN`. Sem a chave, reais continuam pelo WhatsApp. A conta precisa de uma chave Pix cadastrada; sem ela, o QR só vale até a meia-noite do mesmo dia. Webhook no painel do Asaas: `https://<site>/api/pagos/asaas`, com os eventos de cobrança (recebida, confirmada, estornada, vencida, removida e chargeback). Criar o webhook só depois do deploy: depois de 15 falhas seguidas o Asaas pausa a fila.

## Feito / pendente

- [x] Tabela `pagos`, liberação automática, pagamento único em pesos, aviso e página de volta.
- [x] Compra pela página inicial, passando pelo login ou cadastro.
- [ ] Passar de `/checkout/preferences` para a API de Orders (`POST /v1/orders`, aviso do tipo `order`): o Mercado Pago marca a de preferências como descontinuada, sem data publicada.
- [x] Mensal no Mercado Pago (débito automático) e cancelar na Planes.
- [x] Asaas: Pix em qualquer prazo, com CPF de quem paga, QR na janela e aviso.
- [ ] Guardar a cotação usada em cada Pix (coluna nova em `pagos`).
- [ ] Reembolso e contracargo: hoje só mudam o status do pagamento; o acesso é tirado à mão em Accesos.
- [ ] Botões de arrependimento e de baixa (Disposição 954/2025).
