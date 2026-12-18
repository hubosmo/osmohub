# 0033 — PDF do tema montado no navegador, com react-pdf

**Status:** Aceita (fase 1: um tema)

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

## Próximas fases

Seletor em janela (vários temas, matéria, UP), sumário com os temas escolhidos, página de abertura por matéria, glossário opcional, barra de progresso e limites de tamanho.
