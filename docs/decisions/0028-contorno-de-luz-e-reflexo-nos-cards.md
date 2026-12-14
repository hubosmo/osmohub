# 0028 — Contorno de luz nos cards e reflexo nas imagens

- **Status:** Aceita
- **Data:** 2026-12-14

## Contexto
No hover, vários cards ganhavam uma borda forte na cor de destaque (vermelho na Oxígeno), que parecia alerta e brigava com a cor da matéria. O pedido foi um efeito de luz, discreto e vivo.

## Decisão
- **Contorno:** no hover, um fio de 1px em degradê corre pelo contorno. Começa na cor de destaque (ou na de `--tema-cor`) e passa para lilás e azul gelo, os tons frios que o vidro fosco reflete. Vive em `globals.css` e vale para `[data-som="cartao"]` (card clicável), `.borda-luz` (card que só tem botão dentro) e `.busca-campo` (quando selecionado).
- **Reflexo:** passa **só sobre imagem** (`CapaReflexo`), nunca sobre o card inteiro. Faixa suave em que o vermelho começa atrás e termina na frente, para dar movimento.
- **Sem mouse:** reflexo e contorno passam uma única vez ao abrir a página, um card após o outro. Na busca selecionada, o contorno dá uma volta e fica parado.
- **«Reduzir movimento»:** nada anima; o contorno aparece parado.

## Alternativas descartadas
- Borda forte na cor de destaque.
- Reflexo atravessando o card inteiro (testado; ficou melhor só na imagem).
- Contorno girando sem parar no celular (distrai e gasta bateria).

## Consequências
Card novo não define `hover:border-*` nem reflexo próprio: leva `data-som="cartao"` ou `.borda-luz` e, se tiver imagem, `CapaReflexo` com `group` no pai. Os tons `--luz-lilas`, `--luz-gelo` e `--luz-brilho` mudam no tema claro.
