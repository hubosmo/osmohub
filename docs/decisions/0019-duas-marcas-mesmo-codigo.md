# 0019 — Duas marcas no mesmo código (Osmo e Oxígeno)

- **Status:** Aceita
- **Data:** 2026-12-05

## Contexto
A Oxígeno é a plataforma do curso preparatório para Medicina UNR (Argentina), hoje hospedado na Kiwify. A ideia é tirá-la de lá usando a mesma organização da Osmo (cursos, temas, vídeo, atlas, quiz, Mi plan, Novedades), com identidade própria (manual "Identidade Visual Oxi": fundo `#0A0E18`, branco, vermelho `#C31036` no "O₂", fonte New Era Casual no logo, uma cor por disciplina).

Alternativas: (a) copiar o repositório; (b) uma plataforma única com várias marcas no mesmo banco (multi-inquilino); (c) um código só, publicado duas vezes, cada deploy com sua marca e seu banco.

## Decisão
**(c) Um repositório, dois deploys.** A marca vem de `NEXT_PUBLIC_BRAND` (`osmo` | `oxigeno`, padrão `osmo`).

- **Dados separados de verdade:** cada marca tem seu projeto Supabase (banco, login, Storage), sua biblioteca no Bunny e seu projeto na Vercel. Nada de coluna "marca" nas tabelas.
- **`lib/brand.ts`** concentra o que muda: nome, slogan, descrição, cores para metadados e ícones gerados, favicon, fundos e rodapé do login, fundo do sistema em `/dashboard` e `/cursos` (`dashboard`, `null` na Osmo), nomes dos níveis do conteúdo e recursos ligados por marca. Componentes leem `MARCA`; não escrevem "Osmo" no código.
- **Cores da interface por CSS:** `<html data-brand="...">` e blocos `:root[data-brand="oxigeno"]` em `globals.css` redefinem os mesmos tokens (`--bg-*`, `--text-*`, `--accent*`, `--auth-*`, `--logo-texto`, `--splash-imagem`). Nenhum componente decide cor pela marca.
- **Logo:** `BrandLogo` escolhe `OsmoLogo` ou `OxigenoLogo`. O logo da Oxígeno é o texto da fonte da marca convertido em contornos (`brand/oxigeno-contornos.ts`, gerado a partir de New Era Casual Bold), então não depende da fonte instalada. "Oxígen" usa `--logo-texto`; o "o₂" usa `--accent`.
- **Cor por disciplina (Oxígeno):** com `recursos.corPorCurso`, o layout de `/cursos/[curso]` injeta um `<style>` (`CorDoCurso`) que troca `--accent` pela `cor_destaque` do curso. A interface inteira, inclusive o "o₂" do logo, fica na cor da disciplina, como nas "Variaciones" do manual. O logo do topo também escreve, embaixo do "o₂", o nome do nível que deu a cor (ex. "biología"), igual às variações do manual; o nome viaja no mesmo `<style>` (`--marca-nivel`), então nunca contradiz a cor.
- **Estrutura da UNR sem nível novo:** na Oxígeno, Curso = Disciplina (ex.: Crecimiento y Desarrollo), Disciplina = UP, Área = Área, Tema = conteúdo. Os nomes exibidos ficam em `MARCA.niveis`.
- **Ícones:** `apple-icon` e `/icons/pwa-*` desenham o ícone da marca (`IconeDaMarca`); favicon por `metadata.icons` (Osmo em `public/icons/`, Oxígeno em `public/oxigeno/`).

## Consequências
- Toda melhoria vale para as duas marcas no mesmo push. Algo só de uma marca entra como campo ou recurso em `lib/brand.ts`, nunca como cópia de componente.
- **Migrations valem para os dois bancos:** aplicar em cada projeto Supabase (com aprovação, ADR 0012). O banco da Oxígeno foi criado em 2026-12-05 com todas as migrations, RLS ligado e sem acesso de `anon`/`authenticated` (ADR 0011), e os buckets `capas` e `modelos-3d`.
- Local: `npm run dev:oxigeno` lê `.env.oxigeno.local` (fora do Git) e sobe na porta 3001, com build em `.next/oxigeno`, ao lado da Osmo na 3000.
- Nomes dos níveis aplicados (2026-12-06) com `nomeDoNivel` / `novoNivel`; os da Osmo são os termos que a interface já usava (Curso / Materia / Unidad / Tópico).
- Situación problema (2026-12-06): reaproveita a `descricao` da UP, sem coluna nova; ligada pelo recurso `situacaoProblema`.
- Pendente: botão "Duplicar tema"; pagamentos (Mercado Pago); domínio próprio e biblioteca Bunny da Oxígeno.
