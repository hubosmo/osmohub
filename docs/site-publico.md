# Site público e venda (Oxígeno)

**Status:** proposta; modelo de venda decidido, pontos em aberto na seção 9. Nada foi implementado.
**Data:** 2026-12-14

## 1. Objetivo

Uma página pública que faça o aluno de Medicina UNR entender em poucos segundos o que é a Oxígeno, ver a plataforma por dentro e dar o próximo passo. Quem já é aluno entra com um clique.

- **Público:** aluno de Medicina UNR, chegando principalmente pelo celular (Instagram, WhatsApp).
- **Ação principal (uma só):** criar conta / começar. «Ingresar» fica no topo, discreto.
- **Ideia central:** todo o estudo de cada UP em um só lugar, na ordem certa.

## 2. Situação hoje

| Item | Como está |
|---|---|
| Página inicial (`/`) | Rascunho em português que escreve «OSMO», também na Oxígeno |
| Cadastro | Aberto: quem cria conta acessa **todo** o conteúdo |
| Pagamento | Em construção ([ADR 0051](decisions/0051-pagamentos.md)): pagamento único em pesos pelo Mercado Pago pronto; mensal e Pix pendentes |
| App instalado | Abre em `/login` |
| Domínio `oxigenocurso.com` | Ainda aponta para a plataforma antiga |
| Conteúdo publicado na Oxígeno | 1 UP, 1 tema (Biología), 1 questionário com 4 perguntas, 1 vídeo, 1 artigo. Anatomía sem tema publicado; Nutrición ainda não criada; o restante está na Kiwify, a migrar |

Duas consequências:

1. **Não dá para vender antes de existir controle de acesso**: hoje o pago e o grátis seriam iguais.
2. **A página não pode prometer o que ainda não existe.** O conteúdo mostrado deve vir do banco e crescer sozinho.

## 3. Organização das páginas

| Rota | Para quem | O que é |
|---|---|---|
| `/` | visitante | Página de venda. Aluno logado é levado direto ao `/dashboard` |
| `/login`, `/cadastro` | todos | Como hoje, com a mesma identidade |
| `/terminos`, `/privacidad`, `/reembolsos` | todos | Textos legais |
| `/arrepentimiento` | comprador | Obrigatória quando houver venda (seção 7) |

**Login separado da venda.** A página de venda não embute o formulário: quem ainda não é aluno não se distrai com campos, e quem é aluno toca em «Ingresar». O app instalado continua abrindo em `/login`.

Na Osmo, `/` vira uma versão simples (nome, slogan, ingresar, crear cuenta), em espanhol.

## 4. Estrutura da página, na ordem

Os textos são rascunhos em espanhol, para ajustar.

| # | Bloco | Para que serve | Conteúdo |
|---|---|---|---|
| 1 | Barra | Acesso | Logo, «Contenido», «Precios», «Preguntas», «Ingresar», «Probá gratis» |
| 2 | Abertura | Entender em 5 segundos | «Medicina UNR, UP por UP.» / Disciplinas e ano sob o título, na fonte das capas e grifadas (não usar etiqueta em pílula), «Deja de juntar apuntes sueltos. Cada situación problema explicada, ordenada y lista para practicar.», botão «Probá gratis», frase de um aluno e, ao lado, o átomo com oito recursos, os elétrons do oxigênio (Videos, Cuaderno del alumno, Artículos, Atlas, Cuestionarios, Práctica, Mi plan, En tu celular): bolhas em dois níveis como no átomo real (2 elétrons no de dentro, Videos e Cuestionarios, e 6 no de fora), em anéis cujo plano muda de inclinação e abre e fecha e uma legenda sem caixa, com o elétron escolhido em branco (ícone vermelho) e um reflexo, e um ponto por recurso (o atual enche até a próxima troca) |
| 3 | O problema | Identificação | «Apuntes sueltos, videos por todos lados y no saber qué entra.» |
| 4 | Como se estuda | Mostrar o método | **Montado** (`#como-se-estuda`, direto sobre o fundo; `portada.metodo.estilo` em `lib/brand.ts` escolhe: `"mapa"` (atual: caminho de bolhas ligadas por uma linha que se desenha, com um mini desenho em SVG por passo e a volta ao começo «y repetís con el próximo tema»; sem capturas) ou `"celular"` (a versão anterior, lista ao lado de um celular com as capturas, que seguem pendentes; guardada em `PassosDoMetodo`/`MolduraDoCelular`)). Quatro passos de um tema real: mira el video explicativo (didático, não interativo) → lee el artículo → explora el atlas → ponte a prueba. Uma captura por passo |
| 5 | Por dentro | Prova concreta | Situación problema da UP, questionário com nota em bolha de O₂, «Arma tu práctica», Mi plan, progresso, uso no celular |
| 6 | Conteúdo | Transparência | **Montado** (`#contenido`): botões filtram a disciplina e mostram as capas stories das UPs. A quantidade é a cadastrada no banco (publicadas ou não, dentro de disciplina publicada); a não publicada aparece apagada como «Próximamente», só com nome e capa. Tocar numa capa abre um popup: no computador a capa cresce ao lado do texto, no celular sobe de baixo; mostra a situação problema como na plataforma, o que há na UP (vídeos, artigos, questionários) e as áreas |
| 7 | Alunos | Prova social | Depoimentos reais de alunos, sobretudo de Crecimiento y Desarrollo, com autorização |
| 8 | Preços | Decisão | **Montado** (`#precios`: carrinho: o aluno começa vazio, toca nas capas (uma cópia voa e entra numa «mão de cartas») e vê o preço, com o carrinho ao lado e um O₂ a cada par de matérias; «Comprar» leva ao cadastro enquanto não há pagamento; três ou mais só com `precos.todas`, ainda sem valor; chave mensal/anual e pesos/reais pela cotação do DolarApi, `lib/cotacao.ts`; valores em `lib/brand.ts`, `portada.precos`; matéria sem unidade publicada aparece «próximamente»; ainda sem pagamento). Por disciplina: mensal ou anual, com a economia do anual |
| 9 | Perguntas | Tirar objeções | **Montado** (`#preguntas`, acordeão de uma resposta por vez, textos em `lib/brand.ts`, `portada.perguntas`, link «Preguntas» na barra). Como pago, por quanto tempo tenho acesso, cancelar (mensal: cancela quando quiser, estuda até o fim do mês pago, no mês seguinte não cobra e o acesso termina; **sem devolução após a compra**, porque o aluno prova antes), posso provar antes, funciona no celular (e como instalar o PWA: Android pelo menu do Chrome, iPhone por Compartilhar no Safari), o que a plataforma oferece (disciplina por UP, cada UP com suas matérias; cada tema pode ter artigo, vídeos, atlas e atlas 3D, tabelas, questionários e resumos em PDF, mas nem todo tema tem tudo; **o PDF ainda não existe**), de onde vem o conteúdo (organizado com base no material da própria faculdade e atualizado sempre; a resposta não diz que o site não é oficial). **Respostas são rascunho**: pagamento, prazo de acesso, cancelamento do anual e amostra grátis dependem de decisões abertas; confirmar antes de ir a público |
| 10 | Chamada final | Converter | **Montado** (sem âncora, no desenho da abertura: título grande à direita, do mesmo tamanho do da abertura (`TituloDaChamada`), e à esquerda uma frase, os botões «Probá gratis» e «Ya tengo cuenta» e os contatos como bolhas no desenho dos elétrons do átomo (`BolhaDeContato`: WhatsApp, Instagram, e-mail; só aparecem os preenchidos em `portada.chamadaFinal.contato`, hoje sem o e-mail); textos em `lib/brand.ts`) |
| 11 | Rodapé | Legal e contato | Termos, privacidade, reembolso, arrependimento, WhatsApp, Instagram, aviso de não vínculo com a UNR |

### Regras de texto

- Não prometer aprovação («vas a aprobar»). Dizer o que a plataforma entrega.
- Não anunciar o que não existe (hoje: simulaciones e Atlas 3D).
- Deixar claro que a Oxígeno é um curso independente, **não oficial da UNR**.
- Sem números de alunos ou de aprovação que não se possam comprovar.

**Easter egg:** clicar no «O₂» do átomo abre um popup que apresenta a plataforma como um elemento da tabela periódica (número 8, como os 8 recursos do átomo), com o quadro virando na entrada (texto em `lib/brand.ts`, `portada.segredo`).

## 5. Identidade visual

A mesma da plataforma, para que o site e o produto pareçam uma coisa só:

- fundo escuro azulado, vermelho `--accent`, vidro fosco, bolhas de O₂;
- títulos no estilo das capas (`TituloCapa`), texto corrido na fonte do sistema;
- cor de cada matéria nas seções de conteúdo;
- contorno de luz e reflexo nos cards ([ADR 0028](decisions/0028-contorno-de-luz-e-reflexo-nos-cards.md)), entrada em cascata;
- capturas reais da plataforma, nunca banco de imagens;
- desenhada primeiro para o celular, com o botão principal sempre à mão.

Antes do lançamento: conferir a licença de uso na web da fonte New Era Casual (ADR 0026).

## 6. Venda e acesso

Decidido ([ADR 0029](decisions/0029-venda-da-oxigeno-planos-e-pagamento.md)): venda por **disciplina** (hoje Crecimiento y Desarrollo e Nutrición, 1º ano).

| | Mensal | Anual |
|---|---|---|
| Uma disciplina | $25.000 por mês | $199.000 uma vez |
| As duas juntas | $40.000 por mês | $319.000 uma vez |
| Cobrança | débito automático | pagamento único |
| Acesso | enquanto estiver pago | 12 meses |

**Semestral** (incluído e confirmado em 2026-12-27): $119.000 uma disciplina e $189.000 as duas, pagamento único, 6 meses de acesso (cerca de 21% menos que seis mensalidades).

Crecimiento y Desarrollo tem 12 UPs e Nutrición, 8. O pacote mensal economiza $10.000 (20%) sobre as duas separadas; o anual do pacote mantém a mesma proporção do anual de uma disciplina.

Doze mensalidades somam $300.000: o anual economiza $101.000 (34%) e compensa a partir do 8º mês. A página mostra essa conta («Ahorrás 34%»).

### Regras propostas (confirmar)

- Cancelou o mensal: o acesso vai até o fim do período já pago.
- Cobrança recusada: 3 dias de tolerância antes de bloquear.
- Quem já paga na Kiwify recebe o acesso pelo admin, sem cobrar de novo.
- Amostra, conteúdo bloqueado, liberação manual por e-mail e vencimento: decididos em [ADR 0049](decisions/0049-regras-de-acesso-ao-conteudo.md).

### Meios de pagamento

**Argentina, Mercado Pago.** O mensal usa assinaturas (débito automático) e o anual, o checkout. O valor de uma assinatura ativa pode ser alterado pela [API](https://www.mercadopago.com.ar/developers/es/reference/online-payments/subscriptions/update-preapproval/put), o que permite reajustar (avisando antes).

**Brasil, Pix pelo Asaas.** O anual é uma cobrança Pix comum. Para o mensal há o [Pix Automático](https://docs.asaas.com/docs/pix-automatico), em que o aluno autoriza uma vez; o [blog do Asaas](https://blog.asaas.com/?p=279314) fala em disponibilidade para contas de pessoa jurídica. A conta atual é de **pessoa física**, então o mensal no Brasil começa como uma cobrança Pix gerada a cada mês, que o aluno paga manualmente, com lembrete e os mesmos 3 dias de tolerância. A confirmar com o Asaas: se a conta PF pode usar Pix Automático, exigência de CPF do aluno, limites e taxas.

**Preço em reais: segue a cotação.** O preço de referência é o em pesos; o valor em reais é calculado pela cotação do dia e arredondado para o real inteiro acima. Em 2026-12-14 (cerca de 282 pesos por real, [DolarApi](https://dolarapi.com/v1/cotizaciones/brl)) daria cerca de R$ 89 por mês e R$ 705 por ano em uma disciplina, e R$ 142 por mês e R$ 1.130 por ano nas duas.

- O aluno vê o valor em reais antes de pagar, e ele fica travado naquela cobrança.
- No mensal, cada nova cobrança usa a cotação do dia em que é gerada.
- Se a consulta da cotação falhar, vale a última salva; o admin pode ver e corrigir a cotação.

### O que precisa ser construído

1. Tabela de acessos (aluno, disciplina, plano, validade, origem), com migration nos dois bancos.
2. Bloqueio do conteúdo **no servidor** (páginas, sessões de questionário e vídeos), não só escondendo botões.
3. Tema marcável como «amostra grátis» no admin.
4. Tela no admin para dar e tirar acesso (e migrar os alunos da Kiwify).
5. Mercado Pago: assinatura, checkout e webhook.
6. Asaas: cobrança Pix, recorrência e webhook.
7. «Mi suscripción»: ver plano, validade e cancelar.

Antes das integrações reais, tudo é testado no ambiente de teste (sandbox) dos dois provedores.

**Excluir conta com assinatura ativa** ([ADR 0046](decisions/0046-mi-cuenta-foto-senha-e-dados.md)): primeiro cancelar a cobrança recorrente no provedor, só então apagar a conta. Aluno excluído nunca pode continuar sendo cobrado.

## 7. Exigências legais a confirmar

Pela [Disposição 954/2025](https://beccarvarela.com/novedades/disposicion-n-954-2025-actualizacion-integral-de-la-normativa-sobre-contratacion-a-distancia-derecho-de-arrepentimiento-y-baja-de-servicios/), quem vende online na Argentina precisa mostrar, logo no primeiro acesso e com destaque, o **botão de arrependimento** (10 dias corridos) e, havendo assinatura, o **botão de baixa**. Confirmar com contador ou advogado o texto vigente, as exceções para conteúdo digital já consumido, a forma de faturar e a política de privacidade.

## 8. Fases

| Fase | Entrega |
|---|---|
| A | Controle de acesso, amostra grátis e acesso dado pelo admin (itens 1 a 4) |
| B | Página de venda em `/`, depoimentos, textos legais, SEO e imagem de compartilhamento |
| C | Mercado Pago (item 5), «Mi suscripción» e botão de arrependimento |
| D | Pix pelo Asaas (item 6) |
| E | Medição (visitas → cadastros → compras) e ajustes |

A página (B) pode ser montada em paralelo para revisar o visual, mas só vai a público depois da fase A e com pelo menos uma UP completa publicada.

Notas técnicas: página renderizada no servidor, sem JavaScript além do necessário; componentes em `components/marketing/`; textos por marca em `lib/brand.ts`; `/` continua fora das rotas protegidas do `proxy.ts`.

## 9. Decisões

**Tomadas:** venda por disciplina, mensal ($25.000, débito automático) ou anual ($199.000), e pacote das duas ($40.000 por mês); Mercado Pago na Argentina e Pix pelo Asaas no Brasil, em reais pela cotação do dia; há depoimentos, sobretudo de CyD; quem ensina **não** é destaque da página.

**Em aberto:**

1. Confirmar o anual do pacote ($319.000).
2. Até quando as 20 UPs serão migradas da Kiwify, e com quantas se começa a vender?
3. Depoimentos com autorização, capturas, WhatsApp e Instagram oficiais.
