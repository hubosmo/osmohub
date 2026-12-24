# Performance

Base de performance da Osmo e da Oxígeno (mesmo código, dois deploys). Registra o que já está bom, o que foi medido, os achados por impacto e a ordem para tratar. Atualizar a cada rodada de medição.

Última auditoria: 2026-12-23 (só leitura: log do servidor de desenvolvimento, cabeçalhos e tempos do site publicado, código e tamanho dos arquivos). **Nenhuma mudança de código foi feita.**

Legenda: **OK** confirmado · **ACHADO** a corrigir · **MEDIR** falta dado.

---

## 1. Como foi medido (e o limite disso)

- **Produção:** `curl` contra `www.oxigenocurso.com`, a partir do Brasil (inclui a viagem até a borda de São Paulo e dali até Washington).
- **Desenvolvimento:** o log do servidor local (`prisma:query` e tempo por requisição). **Não representa a produção**: de um computador no Brasil até o banco em `us-east-1`, cada consulta custa cerca de **0,9 s** (`select 1` medido: 880 ms). Em produção, a função e o banco estão na mesma região, e a consulta custa alguns milissegundos.
- Por isso as páginas de 7 a 12 s no desenvolvimento são, em boa parte, distância. O que vale tirar dali é o **número de consultas** e a **sequência** delas, não o tempo.

---

## 2. O que já está bom

| Item | Estado |
|---|---|
| Região da função x banco | **OK.** Oxígeno: função `iad1` (Washington) e banco `us-east-1`. Osmo: banco em `ca-central-1` (Canadá), diferença pequena. O Hobby só permite 1 região |
| Compressão | **OK.** Brotli (`Content-Encoding: br`) nas páginas |
| Fluid compute | **OK.** Ligado na Vercel |
| Peso do JavaScript de coisas pesadas | **OK em parte.** O PDF (`react-pdf`) e o visualizador 3D (`model-viewer`) carregam só quando usados |
| Progresso do aluno | **OK.** `getMeuProgresso` faz 3 consultas em paralelo e monta o resto em memória |
| Dedupe da sessão na mesma requisição | **OK em parte.** `getSessionUser` usa `cache` do React, mas o layout do aluno não o usa (ver P3) |

---

## 3. Medições

**Site publicado (Oxígeno, do Brasil, 4 medições cada):**

| Página | Tempo até o primeiro byte | Tamanho |
|---|---|---|
| `/` (portada pública) | 0,42 a 0,62 s | 27 KB (br) |
| `/login` | 0,36 a 0,38 s | 10 KB (br) |

**Servidor local (consultas por requisição, aproximado; o log mistura pedidos paralelos):**

| Página | Consultas reais |
|---|---|
| Página de um tema | 22 a 44 |
| Página da UP | 15 a 16 (picos de 28 a 58) |
| Dashboard | cerca de 10 |
| Admin, conteúdo | 3 a 23 |

Cada consulta aparece no log com mais 3 comandos (`BEGIN`, `DEALLOCATE ALL`, `COMMIT`): é o modo `pgbouncer=true` do Prisma com o pooler do Supabase. Cada consulta faz então **4 idas e voltas ao banco**. Em produção (1 ms) isso é desprezível; fora da região do banco, pesa muito.

---

## 4. Achados por impacto

### Alto

**P1. RESOLVIDO em 2026-12-23: imagens de fundo da Osmo em PNG de 1,6 a 2,1 MB.** Eram servidas `login-escuro.png`, `login-escuro-mobile.png`, `login-claro.png`, `login-claro-mobile.png`, `capa-mi-plan-escuro.png`, `capa-mi-plan-claro.png` e a ilustração das «Burbujas» (do fim do quiz): cerca de 8 MB. Convertidas para WebP (qualidade 82; diferença média por canal de 0,2 a 1,9 em 255, sem perda visível), ficaram entre 15 e 83 KB cada (a ilustração, com transparência, 70 KB). `lib/brand.ts`, `PastaCard.tsx` e `QuizPlayerFinished.tsx` apontam para os `.webp`. Os PNG originais continuam em `public/`, sem uso: apagar depois da aprovação (estão no histórico do git). **Correção da primeira versão deste achado:** os `public/oxigeno/fundo *.png` de 1 a 2 MB **não são servidos**; são os originais de trabalho. A Oxígeno usa os `public/oxigeno/*.webp` (36 a 206 KB), que já estavam certos. Não subir os `fundo *.png` no repositório.

**P2. PARCIAL em 2026-12-23: portada pública e login.** O `/login` voltou a ser **estático**: o aviso de sessão encerrada passou a ser lido no navegador (`useSearchParams` dentro de `Suspense`, em `LoginForm.tsx`), e `next build` confirma `○ /login`. Falta a **portada `/`** (`ƒ`, dinâmica; 0,4 a 0,6 s até o primeiro byte, consulta o banco a cada visita): virar estática com renovação periódica e ao publicar conteúdo. `/recuperar-senha` também é dinâmica, porque lê `?erro=` na página; mesma correção do login.

### Médio

**P3. RESOLVIDO em 2026-12-23 (menu e layout do aluno).** O layout rodava tudo em fila (`getUser`, admin, árvore de cursos, novedades). Agora usa `getSessionUser` (a página reaproveita a chamada) e roda admin, árvore e novedades juntas com `Promise.all`. A árvore (`getNavData`) passou a usar `relationLoadStrategy: "join"` (uma consulta em vez de três). **Cache da árvore: descartado por ora.** Em produção cada ida ao banco custa só algumas dezenas de ms, e o cache traria o risco de menu desatualizado se uma action esquecesse de invalidar. Se um dia valer, o mapa é: toda escrita em curso/UP/matéria passa por `content-structure.ts`, `content-exclusao.ts`, `content-fundos.ts` e `content-importar-materia.ts` (cada um com um `revalidate()` local). O `getUser` do middleware **deve continuar** (ele derruba as sessões encerradas, ADR 0036).

**P4. RESOLVIDO em 2026-12-23 (página do tema).** Medido em produção (Brasil → iad1): espera do servidor de **1,65 s** (primeira, função fria) e **1,08 s** (aquecida), contra 0,4 a 0,7 s da portada. Causa: `getTopicoPorSlug` carrega 12 relações aninhadas e o Prisma 6 faz uma consulta por relação, em fila (18 consultas). Correção: `previewFeatures = ["relationJoins"]` no `schema.prisma` + `relationLoadStrategy: "join"` na consulta (não muda o banco nem exige migration). Medido no mesmo tema contra o banco da Oxígeno a partir do Brasil (cada ida custa ~0,9 s): **5,5 s e 18 consultas → 0,85 a 1,0 s e 4 consultas**, resultado idêntico (`JSON.stringify` igual). Além disso, sessão, resumo de tentativas, progresso, modelos 3D e miniatura rodam em paralelo (`Promise.all`). Medido em produção depois do deploy: espera de **0,94 s** (ganho pequeno, porque o banco não era o gargalo). Com `PERF_LOG=1` (2026-12-23): banco e montagem do tema ~200 ms, layout ~220 ms, mas o `auth.getUser` do middleware **166 a 588 ms**, e de novo no proxy (ADR 0037) **154 a 622 ms**, mais 116 a 148 ms do `getUser` da página. **Correção (ADR 0038):** o proxy passou a conferir o token localmente (`getClaims`, chaves ES256) e só os layouts protegidos confirmam a sessão na rede. **Resultado em produção (2026-12-23, 23:08):** `proxy: auth.getClaims` de **0 a 8 ms** e `sessao: auth.getClaims` de **8 ms**; espera do tema **0,50 a 0,62 s** (era 1,08 a 1,65 s no início do dia). A última troca (página lendo o usuário do token) quase não mudou o total, porque aquele `getUser` já rodava em paralelo com a busca do tema. O tema está a uns 0,15 a 0,2 s do piso de uma página dinâmica sem banco (`/recuperar-senha`, 0,35 a 0,43 s, que é o caminho Brasil → borda gru1 → função iad1). Descer mais exigiria trocar banco e função de região ou cache de página; não compensa agora. Os 7 `SELECT 1` idênticos por página não têm origem identificada (talvez só do desenvolvimento).

**P5. Nenhuma atualização otimista nas ações do aluno.** O `useOptimistic` não é usado em nenhum componente do aluno. Salvar na pasta, marcar progresso e concluir esperam a resposta do servidor antes de mudar a tela. Começar pelas mais frequentes.

**P6. O artigo é montado pelo Tiptap no navegador.** `ArtigoRenderer` usa `useEditor`, ou seja, o aluno baixa o editor inteiro só para ler. Renderizar o JSON do artigo para HTML no servidor evita esse JavaScript. MEDIR antes: o tamanho do pacote da página do tema.

### Baixo

**P7. `pgbouncer=true` e as 4 idas e voltas.** Irrelevante hoje (mesma região). Rever se algum dia o banco e a função ficarem em regiões diferentes ou se aparecer lentidão nos logs da Vercel; a saída é o adaptador de driver do Prisma ou o modo de sessão do pooler.

**P8. Índices.** O schema declara poucos `@@index` (5) além dos únicos. Com 69 temas não pesa; ao crescer, conferir as colunas de chave estrangeira mais filtradas (`progresso_topicos`, `tentativas_quiz`, `videos`, `topicos`). MEDIR com `EXPLAIN` nas consultas lentas.

**P9. Cache de dados.** Não há nenhum cache em `src` (`revalidate`, `unstable_cache`, `use cache`). Além da árvore de cursos (P3), candidatos: contagens da portada e capas de vídeo do Vimeo (já usa `revalidate` de 1 dia).

---

## Medição por etapa em produção (`PERF_LOG`)

`lib/perf-log.ts` escreve `[perf] etapa: N ms` nos logs quando a variável `PERF_LOG=1` está definida; sem ela não faz nada. Etapas medidas: `proxy: auth.getClaims`, `proxy: auth.getUser (confirmação)` (no máximo 1x por minuto por sessão), `sessao: auth.getClaims`, `layout: isAdminUser / getNavData / novedades` e `layout (total até montar)`, `tema: getTopicoPorSlug / espera da sessão / resumo de tentativas / progresso / modelos 3D / miniatura do vídeo` e `tema (total até montar)`. Para usar: Vercel → Settings → Environment Variables → `PERF_LOG=1` (Production) → Redeploy; carregar um tema 3 vezes; ler em Logs (filtrar por `[perf]`); depois apagar a variável e fazer Redeploy. Não mede o render do JSX (a hidratação e o Tiptap ficam fora, ver P6). Para novas medições, envolver a etapa com `medir("rótulo", () => ...)`.

## 5. Ordem sugerida

1. ~~**P1**: converter os fundos para WebP~~ (feito).
2. **P2**: o login está estático (feito); falta a portada `/` estática com renovação e o `/recuperar-senha`.
3. **P3 e P4**: layout e página do tema em paralelo, e `getSessionUser` no layout (feito), e `JOIN` das relações no tema e no menu (feito); cache da árvore descartado por ora.
4. Rastrear as consultas repetidas da página do tema e da UP (a parte de MEDIR de P4).
5. **P5** nas ações mais usadas.
6. **P6** depois de medir o pacote.
7. Reavaliar em produção com 5 a 10 alunos reais: os logs da Vercel (Functions, Observability) mostram o tempo real por rota, que é o dado que decide o resto.

Dica de trabalho local: como o banco fica longe, o desenvolvimento é lento por distância. Para testar performance com tempos úteis, usar um Postgres local (Docker) ou medir direto no site publicado.
