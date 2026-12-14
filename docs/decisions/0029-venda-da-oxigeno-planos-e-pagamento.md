# 0029 — Venda da Oxígeno: planos e meios de pagamento

- **Status:** Aceita (não implementada)
- **Data:** 2026-12-14

## Contexto
A Oxígeno vai vender as disciplinas do 1º ano de Medicina UNR (Crecimiento y Desarrollo e Nutrición). Há alunos na Argentina e no Brasil.

## Decisão
Vende-se por **disciplina**, em dois planos:

| Plano | Preço | Como cobra | Acesso |
|---|---|---|---|
| Mensal, uma disciplina | 25.000 ARS | débito automático | enquanto estiver pago |
| Anual, uma disciplina | 199.000 ARS | uma vez | 12 meses a partir da compra, sem renovação automática |
| Mensal, as duas | 40.000 ARS | débito automático | enquanto estiver pago |
| Anual, as duas | 319.000 ARS (a confirmar) | uma vez | 12 meses a partir da compra, sem renovação automática |

No Brasil a conta do Asaas é de pessoa física: o mensal começa como cobrança Pix paga manualmente a cada mês.

- **Argentina:** Mercado Pago (assinaturas para o mensal, checkout para o anual).
- **Brasil:** Pix pela conta do Asaas, em reais. O preço de referência é o em pesos; o valor em reais sai da cotação do dia, arredondado para cima, e fica travado na cobrança. A cotação usada é guardada junto com o pagamento.
- O acesso só é liberado pela confirmação do provedor (webhook), conferida na API dele; nunca pela volta do navegador.
- Preços ficam configuráveis, sem número fixo no código: o peso muda rápido.

## Consequências
- Precisa de controle de acesso por disciplina antes de qualquer cobrança (hoje todo cadastro vê tudo).
- Dois provedores, uma só tabela de acessos.
- Chaves do Mercado Pago e do Asaas entram só nas variáveis de ambiente, nunca no Git nem em conversa.
