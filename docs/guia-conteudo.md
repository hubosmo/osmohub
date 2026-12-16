# Guia de conteúdo de um tema

Roteiro para criar o texto de um tema a partir de uma transcrição ou de um material de estudo. Serve para o Claude Code neste projeto e, colando o documento inteiro, para outra IA.

## 1. Como pedir

```
Cria o conteúdo de um tema seguindo docs/guia-conteudo.md.
UP: 01
Matéria: Biología
Título: (opcional)
Imagens do atlas: (opcional: uma linha dizendo o que cada imagem mostra)
Texto:
<cole aqui a transcrição ou o material>
```

## 2. Regras gerais

- **Idioma:** espanhol latino-americano. Tratamento por *tú* ou impessoal, sem voseo, igual aos temas já publicados.
- **Fonte:** só o texto enviado. Não acrescentar dados, datas, exemplos ou classificações que não estejam nele. O que faltar, perguntar.
- **Erros da fonte:** se algo parecer errado, impreciso ou desatualizado, não copiar nem corrigir em silêncio. Listar na entrega o que o texto diz, o que foi escrito e por quê.
- **Linguagem:** alunos do 1º ano de Medicina. Frases curtas, um conceito por parágrafo, termos técnicos em negrito na primeira vez.
- **Limpar a fala:** tirar saudações, despedidas, repetições e muletas da transcrição.
- **Nomes científicos:** em itálico.
- **Sem travessão** nos textos.

## 3. Campos do tema

Todos entram no pacote, mesmo os curtos. «Rico» aceita parágrafo, negrito, itálico e lista; «simples» é texto puro.

### Tema

| Campo | Formato | Tamanho | Como escrever |
|---|---|---|---|
| Título | simples | até 60 caracteres | Nome do assunto, sem «Clase de» |
| Descripción corta | simples | 120 a 200 caracteres | Aparece no card do tema. Começa com «Estudio de…» ou «Cómo…» e enumera o que há dentro |
| Objetivo | rico | 3 a 5 itens | Frase de abertura «Al finalizar la clase, se espera que puedas:» e lista numerada; cada item começa com um verbo em infinitivo (reconocer, describir, diferenciar, interpretar) |
| Duración estimada | número | minutos | Só se o usuário informar a duração do vídeo |

Na lista numerada, usar a numeração da própria lista, sem escrever «1.» dentro do item.

### Vídeo

| Campo | Formato | Tamanho | Como escrever |
|---|---|---|---|
| Título | simples | até 60 caracteres | Normalmente o título do tema |
| Descripción | rico | 2 ou 3 parágrafos curtos | Aparece acima do vídeo. «En esta clase vamos a…», depois o que será visto, com os conceitos em negrito |
| Leyenda | rico | título e 4 a 6 tópicos | Caixa que se expande abaixo do vídeo. Resumo dos pontos principais, para revisar sem rever o vídeo |

### Artigo

- Seções com subtítulos; parágrafos de 2 a 4 linhas; listas quando houver enumeração.
- Sem repetir o título do tema no começo.
- Ordem: por que o assunto importa, conceitos, classificação ou processo, exemplos.
- Os termos do glossário precisam aparecer escritos no corpo (não só em subtítulo) para serem marcados.

### Tablas

- De 1 a 3, só quando houver comparação, classificação ou sequência.
- Colunas: **Categoría**, **Contenido** e, se ajudar, uma extra com cabeçalho próprio.
- Célula curta (até umas 12 palavras), texto simples.
- Tipo `resumen` para revisar; `estudio` para memorizar.

### Cuestionario

| Campo | Como escrever |
|---|---|
| Título | Igual ao título do tema |
| Descripción | Uma frase: «Comprueba si puedes…» com 2 ou 3 habilidades do objetivo |
| Questões | 10 a 15; cerca de dois terços de múltipla escolha (4 opções) e um terço de verdadeiro ou falso |
| Explicación | Uma ou duas frases dizendo por que a resposta é a certa |
| Término | Vira o item de «Lo que aprenderás», que o aluno marca ou desmarca antes de começar. Usar de 3 a 6 grupos por questionário, cada um com 2 questões ou mais e o mesmo nome em todas do grupo |

- Cada questão tem uma única resposta correta, que está no texto da fonte.
- Distratores plausíveis e de tamanho parecido; variar a letra da correta.
- Evitar «todas las anteriores», «ninguna» e enunciados negativos.
- Cobrir todos os objetivos do tema.

### Glosario

- Antes de criar um termo, conferir se ele já existe (singular, plural e sinônimos).
- Termo existente com **outro sentido** não se marca (ex.: «Familia» da Salud Mental não é a categoria taxonômica).
- Definição de uma ou duas frases, que se entenda fora do artigo, até 1000 caracteres.
- Marcar só a primeira vez que o termo aparece.

### Atlas (imagens enviadas pelo usuário)

| Campo | Formato | Como escrever |
|---|---|---|
| Título do grupo | simples | O que as imagens têm em comum |
| Leyenda | rico | Nome da estrutura em negrito e 1 a 3 frases sobre o que observar |

Só escrever legenda de imagem que o Claude viu ou que o usuário descreveu.

### Atlas 3D

Título até 120 caracteres; descripción simples até 500. Licença e créditos vêm do autor do modelo, nunca inventados.

### Quando for pedido

| Onde | Campos |
|---|---|
| Materia (área) | Descripción: um parágrafo com os assuntos que ela cobre nessa UP |
| UP (disciplina) | Situación problema: **só o texto oficial da cátedra**, nunca inventado |
| Novedad | Título curto e resumen de até 300 caracteres |

## 4. Entrega

Arquivo `material/upNN/tema-<slug>.md`, **no mesmo formato que o card «Importar contenido» entende** (está escrito em `src/lib/importacao/prompt.ts`), para poder ser colado no painel do tema. Junto, na conversa: os pontos ajustados em relação à fonte e o que falta o usuário fazer.

Há dois caminhos:

1. **Pelo painel:** no tema, abrir «Importar contenido», colar o texto base, copiar o prompt, usar numa IA, colar a resposta, revisar e importar.
2. **Pelo Claude Code:** enviar o texto aqui; o Claude monta o arquivo e, depois da aprovação, grava.

Mudou o formato: ajustar `prompt.ts` e `ler.ts` juntos.

## 5. Gravação no banco

Só depois da aprovação, e sempre:

- tema **não publicado** e questionário **oculto** (são publicados separadamente no painel);
- ligar as seções que têm conteúdo (artigo, tabelas); vídeo e atlas ficam desligados até o usuário anexar os arquivos;
- os bancos local e publicado são o mesmo: não usar recurso de artigo que o site publicado ainda não entende;
- conferir o que foi gravado e apagar scripts temporários.

## 6. O que fica com o usuário

Vídeo, imagens do atlas, modelo 3D, duração, revisão das respostas e publicação.
