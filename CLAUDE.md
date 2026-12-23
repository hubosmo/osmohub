# Osmo — Plataforma Educacional

> "Ciencias que Conectan"

## Idioma da Plataforma

**Espanhol latino-americano** (`es-419`). Todo texto visível ao usuário — UI, mensagens, metadados, labels, erros — deve estar em espanhol. Nunca usar português ou inglês no conteúdo voltado ao aluno.

## Visão Geral

Osmo é uma plataforma educacional interativa voltada para ciências (Anatomia, Fisiologia, Farmacologia, Bioquímica, Física, Biologia, etc.). O aluno navega por disciplinas, áreas e tópicos, consumindo vídeos, artigos interativos e simulações/jogos, além de poder montar um plano de estudos personalizado.

Referência de experiência: **Kenhub**.

---

## Duas marcas: Osmo e Oxígeno

O mesmo código publica **duas plataformas**: a Osmo e a **Oxígeno** (curso preparatório para Medicina UNR). Cada uma tem seu deploy na Vercel, seu Supabase (banco, login, Storage) e sua biblioteca Bunny; a marca vem de `NEXT_PUBLIC_BRAND` (`osmo` | `oxigeno`). Ver [ADR 0019](docs/decisions/0019-duas-marcas-mesmo-codigo.md) e o guia [docs/oxigeno.md](docs/oxigeno.md).

- Toda mudança vale para as duas. Nunca escrever "Osmo" ou "Oxígeno" direto num componente: ler `MARCA` de `lib/brand.ts`
- O que muda por marca (textos, imagens, nomes dos níveis, recursos ligados) entra em `lib/brand.ts`; cores, em `:root[data-brand="..."]` no `globals.css`
- Migration nova vai para **os dois bancos** (`npm run db:deploy` e `npm run db:deploy:oxigeno`), com aprovação
- Rodar a Oxígeno local: `npm run dev:oxigeno` (porta 3001, `.env.oxigeno.local`)

---

## Stack Técnica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript), React 19 |
| Estilização | Tailwind CSS + shadcn/ui |
| Banco de dados | Supabase (PostgreSQL) |
| ORM | Prisma |
| Autenticação | Supabase Auth |
| Vídeo | Bunny Stream (embed; YouTube e Vimeo também aceitos) — ver ADR 0009 |
| Storage | Supabase Storage / Cloudflare R2 |
| Editor de artigos | Tiptap (editor baseado em blocos) |
| Estado cliente | Zustand |
| Data fetching | TanStack Query |
| Deploy | Vercel (frontend) + Supabase (backend) |

---

## Estrutura de Pastas

```
src/
├── app/
│   ├── (auth)/             # login, cadastro, verificar-email
│   ├── (student)/          # área do aluno
│   │   ├── dashboard/
│   │   └── cursos/
│   │       └── [curso]/
│   │           └── [disciplina]/
│   │               └── [area]/
│   │                   └── [topico]/   # página unificada: vídeo + artigo + atlas + simulação
│   ├── (admin)/            # painel administrativo
│   │   └── admin/
│   │       ├── content/    # ContentTree — gestão completa de conteúdo
│   │       ├── quizzes/    # builder de quizzes
│   │       ├── modelos-3d/ # biblioteca do Atlas 3D
│   │       ├── novedades/  # feed de novedades
│   │       ├── simulaciones/ # (pendente)
│   │       └── usuarios/   # (pendente)
│   └── api/
├── components/
│   ├── ui/                 # shadcn/ui base
│   ├── layout/             # header, sidebar, nav
│   ├── student/            # componentes da área do aluno
│   ├── admin/              # componentes do painel admin
│   │   └── panels/         # painéis inline do ContentTree
│   ├── editor/             # editor Tiptap + extensões de bloco
│   └── simulations/        # tipos de simulação renderizáveis (pendente)
├── lib/
│   ├── db/                 # queries Prisma por entidade
│   ├── actions/            # server actions por domínio
│   ├── supabase/           # clientes Supabase (browser, server, admin)
│   └── utils/
├── hooks/                  # hooks compartilhados (useIsMobile, etc.)
├── types/
└── prisma/
    └── schema.prisma
```

---

## Convenções de Código

- **TypeScript estrito** — sem `any`, tipos explícitos em funções públicas
- **Componentes**: PascalCase (`StudentDashboard.tsx`)
- **Funções/hooks**: camelCase (`useStudyPlan.ts`)
- **Arquivos de rota**: kebab-case (convenção Next.js)
- **Imports**: absolutos via `@/` (configurado em tsconfig)
- **Server Components por padrão** — usar `'use client'` apenas quando necessário
- **Queries de banco** ficam em `lib/db/`, nunca inline em componentes
- **Variáveis de ambiente** sempre tipadas em `lib/env.ts` com validação Zod

---

## Temas

A plataforma suporta tema **escuro** e **claro**. Ver `docs/brand.md` para paleta completa e tokens CSS.

- Implementado via `class` no `<html>` (`dark` / `light`)
- Tokens CSS em `globals.css`
- Nunca hardcodar cores — sempre usar tokens/variáveis

---

## Documentação Relacionada

- [Mapa do Sistema](docs/system-map.md) ← **ler primeiro: rotas reais, fluxos, componentes, arquivos**
- [Segurança](docs/seguranca.md) ← o que está protegido, riscos abertos e checklist antes de vender
- [Performance](docs/performance.md) ← o que foi medido, achados por impacto e a ordem para tratar
- [Guia de Construção](docs/guia-construcao.md) ← checklist de fases (o que está done/pendente)
- [Site público e venda](docs/site-publico.md) ← proposta da página de venda, acesso pago e fases
- [Osmo e Oxígeno](docs/oxigeno.md) ← as duas marcas: o que cada uma tem, migrations nos dois bancos, publicar, e-mails
- [Mapa de Módulos](docs/module-map.json) ← dependências detalhadas por módulo
- [Design System — regras de uso](docs/design-system.md) ← **ler antes de criar qualquer UI** (raio, motion, loading, modais)
- [Decisões (ADRs)](docs/decisions/README.md) ← **o que já foi decidido e por quê; não refazer**
- [Brand & Paleta](docs/brand.md)
- [Arquitetura Técnica](docs/architecture.md)
- [Modelo de Conteúdo](docs/content-model.md)
- [Guia de conteúdo de um tema](docs/guia-conteudo.md) ← **seguir ao criar artigo, legendas, tabelas e questionário**
- [Funcionalidades](docs/features.md)
- [Schema do Banco](docs/database-schema.md)

## Regra de Ouro

Antes de implementar qualquer módulo novo:
1. Verificar status no `docs/guia-construcao.md`
2. Consultar `docs/module-map.json` → campo `depends_on` e `used_by` do módulo
3. Implementar sem afetar módulos com status `done`
4. Atualizar `module-map.json` (status, files) e marcar `[x]` no guia ao concluir (`npm run check:docs` falha se um módulo citar arquivo que não existe)
5. Se tomou uma decisão relevante (escolha entre alternativas, nova regra, bug que revelou uma regra), criar um ADR em `docs/decisions/` e atualizar o índice
6. Se mudou rota, componente, action, query ou schema, atualizar `docs/system-map.md` (e `docs/database-schema.md` se for schema) na mesma tarefa

### Definição de pronto (antes de commitar)

- [ ] `npm run check` passa (limites de tamanho, proteção das actions de admin, acesso a dados só em `lib/`, typecheck e lint). O lint tem zero erros e zero avisos (`--max-warnings 0`): qualquer aviso novo quebra o check. Se for mesmo necessário silenciar uma regra, use `eslint-disable-next-line` com a justificativa depois de `--`
- [ ] Ler `localStorage` ou `sessionStorage` com `useLocalStorageValue` / `useSessionStorageValue`, nunca `setState` dentro de `useEffect` (ADR 0013)
- [ ] Nenhuma cor hex nova: só variáveis do tema (ver `docs/design-system.md`); `npm run check:colors` falha se um arquivo ganhar hex
- [ ] Botão de ação com carregamento usa `LoadingButton`; modal usa `ui/Modal` (nunca `fixed inset-0` à mão); imagens em slide usam `useImagePreload`
- [ ] Tela do aluno nova: botão com `.btn-capa`, card clicável com `data-som="cartao"`, sem conteúdo com `EstadoVazio` (design system, seção 5)
- [ ] Nada reimplementado que já exista em `components/ui/`, `hooks/` ou `lib/`
- [ ] Parâmetro de URL usado como destino de redirect passa por `safeInternalPath`
- [ ] Server action nova em `lib/actions/` começa com `await requireAdmin();` (ou, se for pública, entra na lista de `scripts/check-admin-actions.mjs` com justificativa). Nunca confiar em ID de usuário vindo do cliente: obter da sessão
- [ ] Mudou o schema: gerou migration contra banco **local** (`npm run db:migrate`); nunca `db push` nem `migrate dev` no Supabase (ADR 0012)
- [ ] Texto visível em espanhol latino
- [ ] Docs atualizados (itens 4 a 6 acima)

---

## Padrões de Código — Regras de Crescimento

Estas regras evitam acúmulo silencioso. Aplicar **durante** a escrita, não depois.

### Viewport responsivo

Para ajustes só de aparência, os prefixos do Tailwind (`sm:`, `md:`, `lg:`) funcionam e podem ser usados.
Quando muda estrutura ou comportamento, usar o hook (ver ADR 0002):

```ts
import { useIsMobile } from "@/hooks/useIsMobile";
const isMobile = useIsMobile();        // padrão: < 768px
const isMobile = useIsMobile(640);     // breakpoint customizado
```

- Nunca recriar o `useEffect` de viewport manualmente em um componente
- `@media` em `<style>` JSX funciona — usar apenas para CSS puro (não lógica)

### Server Actions — um arquivo por domínio

```
lib/actions/
  content-structure.ts   → CRUD curso / disciplina / area / topico / capas
  content-exclusao.ts    → excluir curso / disciplina / area / topico em cascata (ADR 0020)
  content-fundos.ts      → fundos de tela por curso/disciplina e por área, e desfoque (ADR 0021)
  content-atlas.ts       → imagens standalone e grupos de imagens
  content-tabelas.ts     → tabelas e linhas
  content-media.ts       → video e artigo
  content-quizzes.ts     → quiz, questões, opções, vínculo com tópico (próximo do limite: dividir ao crescer)
  content-quiz-imagens.ts → imagens das questões e opções
  content-modelos3d.ts   → biblioteca de modelos 3D (+ content-modelos3d-pontos.ts para os pontos)
  content-novedades.ts   → publicar e excluir novedades (admin)
  content-ultimo-topico.ts → último tópico visto (aluno)
  progresso.ts           → artigo lido e vídeo assistido (aluno)
  quiz-tentativas.ts     → tentativas de quiz (aluno; pontuação no servidor)
  pastas.ts              → Mi plan (aluno)
  novedades.ts           → marcar novedades como vistas e "Ver más" (aluno)
  auth.ts, search.ts     → logout e busca
  content-simulacoes.ts  → (criar quando implementar simulações)
```

- Cada domínio novo → arquivo novo, nunca adicionar em arquivo de outro domínio
- Utilitários locais (`s()`, `revalidate()`) são duplicados por arquivo — são pequenos demais para extrair

### Seções da página de tópico — componentes separados

Cada tipo de seção tem seu arquivo em `components/student/`:

```
TopicVideoSection.tsx    ✓
TopicAtlasSection.tsx    ✓
TopicQuizSection.tsx     ✓
TopicAtlas3DSection.tsx  ✓
TopicSimSection.tsx      → criar ao implementar simulação
```

- A página `[topico]/page.tsx` apenas orquestra — sem lógica visual inline
- Funções auxiliares (formatDuration, toVideoEmbed) ficam no arquivo do componente que as usa

### Limites de tamanho — agir antes de ultrapassar

| Arquivo | Limite | Ação |
|---|---|---|
| Qualquer `page.tsx` | ~200 linhas | Extrair seções para `components/` |
| `lib/actions/*.ts` | ~300 linhas | Dividir por subdomínio |
| `lib/db/*.ts` | ~400 linhas | Dividir por entidade |
| `components/layout/*.tsx` | ~400 linhas | Extrair sub-componentes |

### Padrão repetido = hook ou componente

- Mesmo bloco de código em 2 arquivos → extrair antes do 3º
- Mesmo JSX estrutural em 2 lugares → componente compartilhado em `components/student/` ou `components/ui/`

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
