# 0033 — PDF do tema montado no navegador, com react-pdf

**Status:** Aceita (fases 1 e 2: um ou vários temas)

## Contexto

Na Kiwify, o material de apoio de cada vídeo era um PDF separado. Na plataforma, o aluno deve baixar o conteúdo do tema (objetivo, artigo e tablas) em um PDF bonito, e mais adiante montar um PDF próprio com vários temas, uma matéria ou uma UP inteira.

## Decisão

- O PDF é gerado **no navegador do aluno** com `@react-pdf/renderer`. Não usa servidor: sem custo nem limite de tempo na Vercel hobby, e a biblioteca só é baixada quando o aluno clica (import dinâmico em `BotaoPdfTema`).
- Os dados vêm da action `obterDadosPdfTemaAction` (`lib/actions/pdf.ts`, pública do aluno, exige sessão; só tema publicado), que usa `getDadosPdfTema` (`lib/db/pdf.ts`). Só viaja o que o PDF usa: artigo e tablas só se estiverem ligados no tema.
- O artigo (JSON do Tiptap) e o objetivo (HTML convertido para o mesmo JSON, `lib/pdf/html-para-blocos.ts`) são desenhados por `components/pdf/BlocosPdf.tsx`. As marcas de definição e de enlace entre temas viram texto comum.
- Fontes: Noto Sans (OFL; cobre subíndices, letras gregas e acentos, que a Helvetica padrão do PDF não tem) e New Era Casual (títulos, quando a marca usa `tituloCapa`), em `public/fonts/pdf/`. A Noto Sans não tem `→ ≥ ≤`: `limpar()` troca por `› >= <=`.
- Fundo: o `react-pdf` só lê JPG e PNG. `lib/pdf/imagem.ts` desenha a imagem (tema claro da área, depois do curso, depois da marca) num canvas, corta na proporção A4, mistura com branco (15 %) e exporta JPG leve. Se nenhuma imagem carregar, a folha fica branca.
- Cores: o PDF não lê variáveis CSS. O destaque é a `cor_destaque` do nível ou `MARCA.corPrincipal`; os neutros ficam em `lib/pdf/estilo.ts`, escritos em `rgb()`.

## Alternativas descartadas

- Chromium no servidor (Puppeteer): estoura tamanho e tempo da função na Vercel hobby, e uma UP inteira não cabe.
- `window.print()`: resultado depende do navegador e não permite portada, cabeçalho nem fundo confiáveis.

## Vários temas (fase 2)

- A janela (`JanelaPdf`) mostra a árvore UP → matéria → temas (`getArvoreParaPdf`: só temas publicados com objetivo, artigo ou tablas ligados). O aluno marca o que quer e o que incluir (objetivos, artigo, tablas). Máximo de 150 temas por PDF; acima de 30 a janela avisa que pode demorar.
- Os temas saem sempre na ordem da árvore (`getDadosPdfTemas`), e não na ordem em que foram marcados.
- A portada (`components/pdf/CapaPdf.tsx`, dados em `lib/pdf/portada.ts`) tem fundo escuro com pouco desfoque (`prepararCapaEscura`), sempre a versão mobile (vertical como a folha): a da matéria quando é uma só, senão a do curso, senão a da marca. O título repete as medidas do `.titulo-capa` do site (forma de cima branca e inclinada, a de baixo na cor). Uma matéria: título na cor dela e, no logo, o nome da matéria embaixo do o₂. Várias matérias: título do curso na cor da marca e a descrição do curso embaixo («Primer año UNR»). Embaixo à esquerda, a UP e as matérias com a quantidade de temas; no rodapé, o ano, o nome e o e-mail do aluno.
- **Glosario opcional** (caixa «Glosario» ao lado de objetivos, artículo e tablas, desligada por padrão e só vale com o artigo incluído): no fim do PDF, os termos marcados nos artigos escolhidos, sem repetir, em ordem alfabética e por inicial; entra no sumário.
- Com mais de um tema há sumário com a página de cada um e uma abertura por matéria (nome, descrição e lista de temas). Os números do sumário vêm de uma primeira montagem sem fundos (não mudam a paginação) em que cada título anota a página em que caiu; a segunda montagem já os escreve.
- O fundo é sempre `fixed`: uma imagem do tamanho da folha fora do fluxo gerava uma página em branco.
- O nome e o e-mail de quem gerou saem na portada e no rodapé de todas as páginas. Vêm do usuário da sessão no servidor (`obterDadosPdfTemasAction`), nunca de um dado enviado pelo cliente.
- Cores de destaque claras demais são escurecidas com `corLegivel`.
- O arquivo baixado leva o contexto no nome, para o aluno não confundir os PDFs: curso + UP + matéria + tema (um tema), curso + UP + matéria (uma matéria) ou curso + UP(s) (várias matérias). Mais de 3 UPs vira "varias-up"; o nome é cortado em ~120 caracteres (`nomeDoArquivo`).
- Fundos claros: usam a versão mobile (vertical, como a folha) e, na falta, a de PC. As páginas de cada matéria usam o fundo claro dela (na falta, o do curso e o da marca); as páginas neutras (sumário e glosario) usam o fundo claro do curso (`FUNDO_DO_CURSO`).
- Compressão: os fundos são desenhados a 750 px de largura em JPEG 70% (≈12 KB cada). O react-pdf guarda uma imagem repetida em todas as páginas uma única vez; medido: 174 páginas de texto ≈ 750 KB, com o fundo ocupando ~29 KB. O peso do PDF vem do texto, não das imagens.

## Próximas fases

Botão nas páginas da matéria e da UP.
