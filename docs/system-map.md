# Osmo — Mapa do Sistema

> Documento de referência rápida. Ler antes de implementar qualquer módulo novo.
> Mostra o que **realmente existe hoje**, fluxos do usuário, e dependências entre módulos.
> Complementa `module-map.json` (detalhe por módulo) e `guia-construcao.md` (checklist de fases).
> Regras visuais: `design-system.md`. Decisões já tomadas e o porquê: `decisions/`.
> Última verificação contra o código: 2026-11-05.

---

## 1. Status Atual do Sistema

### Concluído (em produção)

| Área | O que existe |
|---|---|
| **Fundação** | env.ts (Zod), Prisma singleton, clientes Supabase (browser + server) |
| **Autenticação** | Login, cadastro, verificar-email, callback OAuth, hook useUser, middleware |
| **Layout aluno** | StudentLayout, Header (com mega-menu de cursos), Sidebar, ThemeToggle |
| **Layout admin** | AdminLayout, AdminNavGuard, AdminSaveForm |
| **Dashboard** | Boas-vindas, DashboardCursos, DashboardNavegar, ContinuarUnidad, ProgresoResumen (card de progresso) |
| **Navegação de conteúdo** | Cursos → Disciplinas → Áreas → Tópicos (hierarquia completa) |
| **Página de tópico** | Vídeo, Artigo (Tiptap), Atlas (imagens + carrossel), Tabelas, Cuestionario (card + configuração de sessão) |
| **Quiz — aluno** | Sessão em tela cheia (`QuizPlayer`): timer em contagem regressiva, 1 ou 2 tentativas, navegação para questões já respondidas, filtro por termo, tela de resultado personalizada, retorno ao tópico de origem |
| **Quiz — admin** | `/admin/quizzes` (lista) e `/admin/quizzes/[id]` (builder: questões, opções, imagens, termos, publicar), vínculo N:N a tópicos (`QuizLinker`) |
| **Tour de onboarding** | TopicTour (um passo por seção que o tema tem, mais «Completa tu tema»; uma vez por navegador, marcado em localStorage assim que abre; estilo Kenhub) |
| **Admin — conteúdo** | CRUD Cursos, Disciplinas, Áreas, Tópicos, Atlas, Tabelas, Vídeo (embed), Artigo |
| **Hooks/utils** | useIsMobile, LastTopicTracker, MobileIndiceBar, TopicSearch |

### Pendente (próximas fases)

| Módulo | Bloqueado por |
|---|---|
| Hospedagem de vídeo própria | Decisão em [ADR 0009](decisions/0009-hospedagem-de-video.md) (Mux vs Cloudflare Stream) |
| Simulações interativas | DragAndDrop, Matching, FillInBlank, etc. (pasta `components/simulations/` vazia) |
| Quiz: modo simulado | `modo` e `tempo_limite_seg` do quiz existem no schema mas não são lidos; as tentativas já são gravadas ([ADR 0014](decisions/0014-tentativas-de-quiz-pontuacao-no-servidor.md)) |
| Progresso do aluno: vídeo e visões agregadas | Vídeo assistido (80 %), artigo lido e quiz aprovado já definem o status do tópico ([ADR 0015](decisions/0015-progresso-do-topico.md)). O status já aparece nas listas da UP e da área e no painel ([ADR 0024](decisions/0024-progresso-visivel-nas-listas.md)). Falta "Meu progreso" |
| Plano de estudos (Mi plan) | pastas.ts, components/student/pastas/ |
| Biblioteca (busca) | lib/db/busca.ts |
| Revisão de segurança restante | Queries de `lib/db/admin.ts` sem guarda própria. RLS e Storage foram verificados e corrigidos em 2026-11-06 (ver [ADR 0011](decisions/0011-autorizacao-admin-em-camadas.md)) |

---

## 2. Hierarquia de Rotas

```
/ (página pública: app/page.tsx + components/marketing; seção #contenido com filtro por disciplina e UPs, lida por lib/db/portada.ts; seção #como-se-estuda (SecaoMetodo, textos em MARCA.portada.metodo; `estilo` "mapa" = MapaDoMetodo com DesenhoDoPasso, "celular" = PassosDoMetodo com as capturas); seção #preguntas (SecaoPerguntas/ListaDePerguntas, acordeão; textos em MARCA.portada.perguntas); chamada final (SecaoChamadaFinal, MARCA.portada.chamadaFinal); seção #precios (SecaoPrecos/CarritoDeLaPortada/MontePlano; o botão sempre leva ao cadastro e dele a /planes com o plano no endereço («Pagar» em pesos com Mercado Pago, «Comprar» no resto), passando pelo login ou cadastro (ADR 0051); valores em MARCA.portada.precos, cotação do real em lib/cotacao.ts); aluno com sessão vai para /dashboard; ver docs/site-publico.md)
/terminos, /privacidad (públicas, app/(marketing)/ + components/marketing/PaginaLegal; textos em lib/legal/, ADR 0043)
├── /login
├── /cadastro
├── /verificar-email
├── /cuenta-eliminada        (despedida depois de eliminar a conta)
├── /recuperar-senha                     ← pede o link de nova senha (e-mail via Supabase Auth)
├── /redefinir-senha                     ← cria a senha nova (chega pelo link: /auth/confirm, ADR 0039)
│
├── /cursos                              ← lista todos os cursos
│   └── /[curso]                         ← disciplinas do curso
│       │                                  (layout.tsx: cor do curso em toda a interface, se a marca usa cor por curso)
│       └── /[disciplina]                ← áreas da disciplina
│           └── /[area]                  ← tópicos da área
│               └── /[topico]            ← página unificada do tópico
│
├── /dashboard
├── /cuestionarios                       ← «Continúa tu práctica» (CuestionariosSeguir: 3 cards compactos — Último hecho, Para repasar, Siguiente da ruta), «Arma tu práctica» (engrenagem abre o popup com recorte, perguntas e tempo), busca e lista agrupada por UP e área
│   └── /cuestionarios/[id]              ← card de entrada do quiz + «Temas relacionados» (ADR 0027)
├── /videos                              ← «Continúa tu estudio» (3 cards: Seguir viendo com a barra do ponto em que parou, Último visto, Siguiente da ruta), busca global e um card por UP
│   ├── /videos/up/[up]                  ← vídeos de uma UP: filtros (matéria, visto), busca e lista agrupada por matéria
│   └── /videos/[id]                     ← página própria do player do tema (vídeo + extras), com «Ver el tema completo» e «Siguiente video»; usa o fundo e a cor da matéria (curso + área, como as páginas de conteúdo) e, sem fundo próprio, o do sistema
├── /simulaciones                        ← «muy pronto» (ainda sem simulações)
│
├── /quizzes/[id]/session                ← sessão de quiz em tela cheia (route group `(quiz)`, ver ADR 0004)
│       query: back, time, attempts, exclude
│
└── /admin
    ├── /admin                           ← painel inicial: negócio e atividade recente (Oxígeno, conteúdo numa linha); só conteúdo na Osmo
    ├── /admin/finanzas                  ← painel financeiro (Oxígeno): receita, recorrente, vencimentos, bajas, conversão, pagos
    ├── /admin/finanzas/pagos            ← todos os pagamentos: filtros no endereço (estado, periodo, moneda, plan, q, mostrar), soma do filtrado, «Cargar más» de 50
    ├── /admin/finanzas/pagos/csv        ← GET: CSV do que está filtrado («;» e BOM UTF-8, até 10.000 linhas); confere o admin na própria rota
    ├── /admin/accesos                   ← acessos por e-mail (Oxígeno)
    ├── /admin/content                   ← árvore de conteúdo (ContentTree)
    ├── /admin/quizzes                   ← lista de quizzes
    └── /admin/quizzes/[id]              ← builder do quiz (QuizPanel)
```

**Nota:** O admin de conteúdo usa um único ContentTree que renderiza painéis aninhados (Curso → Disciplina → Área → Tópico) sem navegar de página. Não existem páginas `/admin/cursos/[id]`, `/admin/disciplinas/[id]` etc.

**Route groups:** `(auth)` login/cadastro · `(student)` área do aluno com header/sidebar · `(quiz)` sessão de quiz sem chrome · `(admin)` painel.

---

## 3. Fluxo do Aluno

```
[Landing page]
    ↓ clica "Entrar"
[Login / Cadastro]  →  Supabase Auth  →  sync tabela users
    ↓ autenticado
[Dashboard]
  ├── DashboardWelcome  (nome + hora)
  ├── DashboardCursos   (carrossel de cursos)
  ├── ContinuarUnidad  (último tópico do banco com o progresso; localStorage como reserva; quem não abriu nenhum recebe o primeiro publicado, como «Empieza por aquí»)
  └── DashboardNavegar (links rápidos)
    ↓ clica em um curso
[/cursos/[curso]]  →  CursoDisciplinas (grade de disciplinas)
    ↓ clica em disciplina
[/cursos/[curso]/[disciplina]]  →  DisciplinaAreas
  ├── Sidebar: lista de áreas (desktop)
  ├── Tabs scroll horizontal (mobile)
  ├── Card de destaque da área selecionada
  └── Lista de tópicos com badges (vídeo, artigo, duração)
    ↓ clica em tópico
[/cursos/[curso]/[disciplina]/[area]/[topico]]  →  TopicoPage
  ├── TopicTour (1ª visita no navegador — floating card, só com os passos das seções que o tema tem)
  ├── LastTopicTracker (salva no banco para ContinuarUnidad)
  ├── Breadcrumb sticky (top:0)
  ├── MobileIndiceBar (índice de seções — mobile)
  ├── Sidebar esquerda com links de seção (desktop)
  ├── Título + Badge de status + Objetivos
  └── Seções numeradas (apenas seções ativas):
      ├── TopicVideoSection  (#video) — com vídeo complementar, AbasDeVideo (Clase | Clase animada)
      ├── ArticuloSection   (#articulo) — ArtigoRenderer Tiptap
      ├── TopicAtlasSection  (#atlas)   — AtlasCarousel + AtlasImageViewer
      ├── TablasSection      (#tablas)
      └── TopicQuizSection   (#cuestionario) — cards dos quizzes publicados vinculados ao tópico
```

### Fluxo do quiz (aluno)

```
[Tópico] → TopicQuizSection
  ├── "Comenzar ▶" ou engrenagem (modal: tempo 5/10/20/30 min, 1 ou 2 intentos,
  │     termos a incluir/excluir, salvar como padrão em localStorage)
  └── router.push /quizzes/[id]/session?back=<tópico>&time=&attempts=&exclude=
        ↓
[(quiz)/layout]  → busca usuário no Supabase, provê UserProvider
[session/page]   → carrega quiz publicado + questões → <QuizPlayer>
  fase "playing"  QuizPlayerPlaying + QuizPlayerOpcoes
                  (timer regressivo, auto-encerra no fim; ‹ › revisa respostas anteriores)
  fase "finished" QuizPlayerFinished (nome no estilo das capas, medidor de O₂, termos para repassar, bolhas na aprovação)
        ↓ "Volver al tema" → router.push(back)     (ADR 0005)
        ↓ "Volver a intentar" → nova sessão
```

Sair da sessão («Volver al tema») volta no histórico em vez de empilhar o tema ([ADR 0004](decisions/0004-quiz-fora-do-layout-student.md)).

Regras de quiz: ver [ADR 0006](decisions/0006-tentativas-em-questoes-binarias.md). Ao terminar, o `QuizPlayer` envia as respostas a `registrarTentativaQuiz`, que calcula a pontuação no servidor e grava em `tentativas_quiz` ([ADR 0014](decisions/0014-tentativas-de-quiz-pontuacao-no-servidor.md)); o card do quiz no tópico mostra última e melhor pontuação.

---

## 4. Fluxo do Admin

```
[/admin/content]  →  ContentTree
  ├── Lista de cursos
  └── Clica em curso → CursoPanel (inline no lado direito)
      ├── Editar nome, slug, capa
      ├── Lista de disciplinas
      └── Clica em disciplina → DisciplinaPanel
          ├── Editar nome, slug, capa, cor, ícone
          ├── Lista de áreas
          └── Clica em área → AreaPanel
              ├── Editar nome, slug, capa
              ├── Lista de tópicos
              └── Clica em tópico → TopicoPanel
                  ├── SectionToggle (liga/desliga vídeo, artigo, atlas, tabelas, quiz)
                  ├── VideoUploadSection (YouTube URL ou Mux)
                  ├── ArtigoEditor (Tiptap — MiniEditor)
                  ├── AtlasBlocksManager → GrupoImagensCard / ImageLegendaEditor
                  └── TabelasCard → colunas + linhas
```

---

## 5. Componentes — Mapa de Arquivos

### Layout
```
src/components/layout/
  StudentLayout.tsx     → wrapper px-4 lg:px-8 py-6 para área do aluno
  DashboardFundo.tsx    → fundo fixo das páginas /dashboard, /cursos e das seções /cuestionarios, /videos, /simulaciones, /plan-de-estudios (Mi plan) e /mi-progreso (configurado por marca em lib/brand.ts)
  StudentHeader.tsx     → header do aluno: monta logo, barra de utilidades, navegação e gaveta mobile
  header/
    HeaderUtilityBar.tsx → barra superior desktop: tema, notificações, menu do usuário (perfil, admin, logout)
    DesktopNav.tsx       → navegação desktop com mega-menu de cursos (estado de hover próprio)
    MobileDrawer.tsx     → gaveta mobile com acordeão de cursos e disciplinas, tema, usuário e logout
    nav-links.ts         → OTHER_NAV (inclui VIDEOS), isCursosActive, isPathActive
  Sidebar.tsx           → sidebar colapsável desktop
  AdminLayout.tsx       → layout admin (sidebar + conteúdo; no celular, barra com AdminMenuMovil)
  AdminSidebar.tsx      → menu lateral do admin, recolhível (ícones só; escolha salva em localStorage "osmo-admin-sidebar"); some no celular
  AdminMenuMovil.tsx    → admin no celular: botão de menu e gaveta (páginas do celular, «Mejor en la computadora», tema, volver, cerrar sesión)
  admin-nav.ts          → ADMIN_NAV (com `movil`: Dashboard, Finanzas e Accesos são as páginas adaptadas ao celular), GRUPOS_ADMIN («Administración» e «Contenido», os dois grupos do menu) e itemAtivo
  ThemeToggle.tsx       → botão dark/light
  TopLoader.tsx         → barra de progresso de navegação
  PageTransition.tsx    → fade-in entre páginas (sem AnimatePresence, ver ADR 0007)
```

### Outros componentes compartilhados
```
src/components/
  ui/          → shadcn base (badge, button, card, dialog, dropdown-menu, input, separator, skeleton, sonner)
                 + LoadingButton (botão de ação primário/secundário com estado de loading)
                 + vidro-fosco (estilo VIDRO_FOSCO: boas-vindas do dashboard, menu lateral do celular e barras de navegação do aluno)
                 + Modal (fundo, animação, clique fora, Escape e role=dialog; usado pelos 4 modais)
  auth/        → AuthShell (fundo com o desfoque .fundo-desfocado, o mesmo da página pública, painéis, logo e rodapé das 3 telas de auth; botão «Inicio» no canto e logo levam à página inicial), AuthInput, AuthGoogleOption (divisor "o" + botão Google), useAuthTheme (paleta própria das telas de auth)
  brand/       → BrandLogo (logo da marca ativa), OsmoLogo, OxigenoLogo (+ oxigeno-contornos.ts, gerado), IconeDaMarca (ícones gerados), OrbitalDecor, GoogleIcon, SplashScreen
  providers/   → ThemeProvider, UserProvider, QueryProvider
  simulations/ → vazia (pendente)
```

### Aluno
```
src/components/student/
  AreaTopicos.tsx         → página /[area]: lista de tópicos da área
  AtlasCarousel.tsx       → galeria de imagens com slide animation
  AtlasImageViewer.tsx    → imagem standalone com legenda colapsável
  CollapsibleCaption.tsx  → legenda expansível (usada pelo AtlasImageViewer)
  ContinuarUnidad.tsx     → card do painel com o último tema: caminho, status, o que falta ou próximo tema e progresso da UP (dados em lib/db/continuar.ts; `getPrimerTema` para o aluno novo, com selo «Tu primer tema» e «Comenzar»)
  BarraDeProgresso.tsx    → barra fina de temas completos (faixa do painel e /mi-progreso)
  ProgresoDoPainel.tsx    → busca o progresso do curso do último tema dentro de <Suspense> e mostra o card (ProgresoResumen) ao lado do ContinuarUnidad
  ProgresoResumen.tsx     → card «Tu progreso» ao lado do ContinuarUnidad (2/3 + 1/3 no computador): nome do curso em título de capa, anel com o % (número que sobe), próxima meta (`proximaMeta`, de 10 em 10 temas) e chip com o cuestionario de menor nota para repasar; leva a /mi-progreso
  NumeroQueSobe.tsx       → número que conta de 0 até o valor junto com o anel (anima o texto direto no DOM)
  SecaoDoPainel.tsx       → título + conteúdo de uma coluna do painel
  MiProgresoVista.tsx     → /mi-progreso (com o fundo do sistema, DashboardFundo): abas de curso (inclusive curso ainda sem temas, com EstadoVazio), card «Tu avance» estreito (título de capa, anel dos temas, barra dos cuestionarios e botão «Continuar» para o último tema) com os cuestionarios para repasar (abaixo de 70 %, com a nota contra a meta) ao lado, na mesma altura, e depois as UPs
  UpsDoCurso.tsx          → client: UPs em linhas de até 6 (no celular 3 à vista, a linha desliza), todas fechadas; tocar numa abre MateriasDaUp (folha no celular, janela no computador; «Siguiente» no topo e grupos por estado); a UP do último tema leva «Aquí vas»
  CursoDisciplinas.tsx    → grade de disciplinas de um curso
  CursosExplorer.tsx      → explorador de cursos
  DashboardCursos.tsx     → carrossel de cursos no dashboard
  DashboardNavegar.tsx    → cards de navegação rápida
  DashboardWelcome.tsx    → boas-vindas com ícone por hora do dia
  DisciplinaAreas.tsx     → página /[disciplina]: seletor de áreas + tópicos (a área escolhida fica em `sessionStorage`, para voltar nela)
  LastTopicTracker.tsx    → rastreia último tópico acessado (banco)
  MobileIndiceBar.tsx     → índice colapsável de seções (mobile only)
  EstudiarBtn.tsx         → rótulo-botão (Estudiar, Continuar ou Repasar) com hover na cor de acento da disciplina
  TopicSidebarNav.tsx     → sidebar do tópico (desktop): links de seção com destaque da seção ativa pelo scroll
  TopicBreadcrumb.tsx     → breadcrumb fixo da página do tópico
  TopicHeader.tsx         → título, bookmark, selo de status (Incompleta, En progreso, Completa), objetivos (id "objetivo" do tour)
  BotaoPdfTema.tsx     → botão ao lado do título do tema: abre a `JanelaPdf` (carrega a árvore de temas com `obterArvorePdfAction` só ao abrir)
  JanelaPdf.tsx        → janela do PDF: atalhos (só este tema, a matéria completa, a UP completa), árvore `ArvoreDeTemas` com caixas em cada nível, opções (objetivos, artigo, tablas) e aviso de peso. Ao gerar: `obterDadosPdfTemasAction` e `lib/pdf/montar.tsx` (ADR 0033)
  ArvoreDeTemas.tsx    → UP → matéria → temas com caixa parcial em cada nível
  TopicSections.tsx       → seções numeradas (vídeo, artigo, atlas, quiz, tabelas); define os ids de âncora do tour
  ArtigoLidoTracker.tsx   → marca o artigo como lido quando o fim fica visível por 2 s
  StatusBadgeConDica.tsx  → selo de status com dica (hover/foco/toque) listando o que falta para completar
  VideoAssistidoTracker.tsx → soma o tempo reproduzido (YouTube/Vimeo/Bunny via postMessage) e marca o vídeo como assistido aos 80 %; no vídeo principal também grava a posição (a cada ~15 s, ao pausar e ao sair) e retoma dela ao abrir
  TopicPrevNext.tsx       → "Continúa tu aprendizaje": tópico anterior e seguinte (id "continua" do tour)
  TopicQuizSection.tsx    → cards de quiz do tópico + modal de configuração de sessão
  QuizPlayer.tsx          → orquestra a sessão (estado, timer, histórico, tentativas)
  QuizPlayerPlaying.tsx   → barra superior, instrução e slide de questões
  QuizPlayerOpcoes.tsx    → layouts por tipo de questão (múltipla, V/F, escolha de imagem)
  QuizPlayerFinished.tsx  → tela de resultado (termos «Para repasar»); medidor de O₂ e bolhas em QuizResultadoVisual.tsx
  RichOrPlain.tsx         → renderiza HTML rico ou texto simples
  TablasSection.tsx       → tabelas interativas com blur-reveal
  ThemeAwareCapa.tsx      → imagem que troca entre capa dark/light
  fonte-capa.ts           → fonte New Era Casual, usada pelo TituloCapa e pelo selo da SituacionProblema
  TituloCapa.tsx          → nome da disciplina no estilo das capas (New Era Casual, duas formas animadas; recurso `tituloCapa`, só Oxígeno)
  CardDestaqueArea.tsx    → card com a capa da área e o progresso real do aluno (página da UP e página da área; compacto no celular; descrição longa abre com «Ver más»)
  SomDeConclusao.tsx      → toca quando o tema passa a completo na página do tema. Sons em lib/sons.ts; liga/desliga em layout/SomToggle (barra e menu do celular); clique dos botões principais (data-som) em layout/SonsDeClique
  RevelarAoRolar.tsx      → seções da página do tema que surgem ao rolar; BarraDeLeitura.tsx enche no rodapé do caminho
  PortadaMateria.tsx      → capa gerada dos questionários (cor da área, ícone Phosphor em dois tons dentro de uma bolha, animação no hover) e selo matéria/Cuestionario; imagem enviada no admin tem prioridade. O ícone sai do nome da área (lista `ICONES`; sem combinação, ponto de interrogação)
  BolhasDeMateria.tsx     → círculos por matéria no «Arma tu práctica» (PracticaArmador): tocar fica só com aquela, os toques seguintes somam ou tiram; a fileira rola arrastando com o mouse e esfuma a borda que corta (hook `useArrastarParaRolar`)
  CuestionariosLista.tsx  → lista de /cuestionarios: chips de UP (lembrada no aparelho), busca, melhor nota e «Ver más» por grupo «UP · materia»
  CuestionariosSeguir.tsx → «Continúa tu práctica» no alto de /cuestionarios: último feito, mais recente não aprobado (repasar) e seguinte na ruta (lib/cuestionarios-ruta.ts); cards compactos com a CapaDeCuestionario
  CapaDeCuestionario.tsx → capa de um cuestionario (imagem enviada ou arte da matéria), usada na lista e nos atalhos
  AtajoDeEstudio.tsx      → card de atalho (etiqueta, título, detalhe e botão) do alto de /cuestionarios e /videos
  VideosLista.tsx         → lista de /videos/up/[up]: chips de UP (lembrada no aparelho), bolhas de matéria, filtro Todos/Sin ver/Vistos, busca e «Ver más» por grupo
  TituloDePagina.tsx      → título das páginas do menu (Videos, Cuestionarios, Simulaciones, Mi plan): TituloCapa onde a marca tem o recurso, h1 simples nas outras
  VideosContinuar.tsx     → «Continúa tu estudio» de /videos: Seguir viendo / Último visto / Siguiente (VideoCard com etiqueta)
  VideosInicio.tsx        → busca global de /videos e grade de cards de UP (VideoUpCard); com busca mostra os vídeos de todas as UPs
  VideoUpCard.tsx         → card de uma UP: capa, vistos/total, duração, matérias; leva a /videos/up/[up]
  VideoCard.tsx           → card do vídeo: miniatura (ou arte da matéria), duração e marca «Visto»
  EstadoVazio.tsx         → telas e seções sem conteúdo ou busca sem resultado (bolhas, selo das capas e saída); é o que /simulaciones mostra enquanto não há simulações
  TemaCard.tsx            → card de tema nas mesmas duas páginas: número que vira ✓, conteúdos (e selo «Animada») e botão conforme o status
  LegendaDeStatus.tsx     → LegendaDeStatus (círculos do TemaCard) e LegendaDeNota (bolhas de nota dos cuestionarios, em /cuestionarios): legenda minúscula dos círculos do TemaCard (por iniciar / en progreso / completo), ao lado do «N temas» da página da UP (DisciplinaAreas) e da da matéria (AreaTopicos)
  ui/Dica.tsx            → dica no estilo do sistema (no lugar do `title` do navegador): <Dica texto="…"> envolve botões de ícone e bolinhas (PDF e guardar do tema, lupa do atlas, bolha de nota, pontos das UPs); DicaFlutuante é usada também pelo TextoTruncado
  TextoTruncado.tsx       → título de uma linha com «…» e dica no estilo do sistema (portal no body, só quando o texto está cortado); usado nos cards de vídeo e nos atalhos «Continúa tu…»
  TemaDescricao.tsx       → descrição do card em uma linha; no PC, se cortada, mostra «Ver más»: ao clicar, a descrição se abre inteira dentro do próprio card
  ProgressoUP.tsx         → conclusão geral da UP ao lado do título (porcentagem ou «UP completada») e o ✓ verde das áreas concluídas
  AnelProgresso.tsx       → anel de temas concluídos na lista lateral (conta em `resumoProgresso`, lib/progresso.ts)
  CapaReflexo.tsx         → reflexo colorido sobre as imagens (hover no computador; no toque passa sozinho ao carregar, um card após o outro). Cores e o contorno de luz dos cards em globals.css (ADR 0028)
  TodosCursos.tsx         → grade de todos os cursos (2 por linha no celular)
  TopicAtlasSection.tsx   → orquestra AtlasCarousel + AtlasImageViewer
  TopicSearch.tsx         → busca dentro de um tópico
  TopicTour.tsx           → tour guiado na 1ª visita (Kenhub-style)
  TopicVideoSection.tsx   → player YouTube/Vimeo/Bunny com toVideoEmbed; com vídeos complementares, mostra o seletor
  AbasDeVideo.tsx         → seletor entre o vídeo principal e os complementares (ADR 0032)
```

### Admin
```
src/components/admin/
  DashboardNegocio.tsx      → /admin da marca que vende: cartões (alunos ativos, receita do mês, vencem na semana, pagos a revisar), «Actividad reciente», «Cuentas» (registradas, com e sem plano) e atalhos; consulta leve em lib/db/dashboard-negocio.ts
  ActividadReciente.tsx     → linha do tempo: pagamentos, contas novas, acessos manuais, débitos cancelados e acessos vencidos
  pagos/                    → FiltrosPagos (busca, selects, bolhas de estado, Exportar CSV) e TablaPagos (tabela no computador, cartões no celular); filtros em lib/pagos-filtros.ts, consulta em lib/db/pagos-lista.ts
  EsqueletoAdmin.tsx        → esqueleto de carregamento (loading.tsx) de Finanzas e Accesos
  finanzas/                 → página /admin/finanzas (consultas em lib/db/finanzas.ts e finanzas-alunos.ts, somas no banco): Atencion (revisar em lista; pagos sem terminar recolhidos), Resumen, GraficoMensual (barras CSS), Desglose (por plano/matéria), ListaVencimientos (filtro 7/30 dias, vencidos, «Solo deben renovar», mostra 8 e leva a Accesos para o resto, e-mail de lembrete), Desglose com top 5 e «Ver todas», ListaPagos, Indicadores, Seccion, formato.ts
  AdminNavGuard.tsx         → bloqueia navegação com mudanças não salvas
  AdminSaveForm.tsx         → form wrapper com submit automático (avisa `stores/admin-salvando` enquanto salva)
  ExcluirConteudoButton.tsx → "Eliminar" dos painéis: modal com o que vai junto e confirmação pelo nome (ADR 0020)
  AdminSaveButton.tsx       → botão "Guardar" dos painéis, fora do form (`form=`): mostra "Guardando…" enquanto o form salva
  AtlasActions.tsx          → ações de atlas (adicionar imagem, etc.)
  AtlasBlocksManager.tsx    → gerencia grupos e imagens do atlas
  CollapsibleCard.tsx       → card recolhível usado nos painéis
  QuizImagePicker.tsx       → seletor de imagem do quiz (upload + galeria unificada quiz/atlas)
  QuizLinker.tsx            → vincula/desvincula quizzes de um tópico
  ContentTree.tsx           → árvore de conteúdo (painel principal)
  DuracaoInput.tsx          → input de duração em minutos
  GrupoImagensCard.tsx      → card de grupo de imagens
  ImageLegendaEditor.tsx    → editor de legenda de imagem
  ImageUploadForm.tsx       → upload de imagem para Supabase Storage
  SectionToggle.tsx         → toggle de seções do tópico (vídeo, artigo, etc.)
  TabelasCard.tsx           → editor de tabela com colunas e linhas
  panels/
    AreaPanel.tsx           → painel de edição de área
    CapaUploadSection.tsx   → upload de capa (curso/disciplina/área): comprime no navegador (`COMPRESSAO_CAPA`: WebP, lado maior 1920 px) e salva a URL com `?v=` para não ficar presa no cache
    CursoPanel.tsx          → painel de edição de curso
    DisciplinaPanel.tsx     → painel de edição de disciplina
    EmptyPanel.tsx          → estado vazio quando nada está selecionado
    QuizPanel.tsx           → builder do quiz (página /admin/quizzes/[id])
    QuestaoRow.tsx          → edição de uma questão
    OpcaoRow.tsx            → edição de uma opção
    quiz-types.ts           → tipos compartilhados do builder
    TopicoPanel.tsx         → painel completo de edição de tópico
```

### Editor
```
src/components/editor/
  ArtigoRenderer.tsx  → renderiza JSON Tiptap como HTML (área do aluno)
  MiniEditor.tsx      → editor Tiptap simplificado (admin)
```

---

### Hooks, utilitários e scripts
```
src/hooks/useIsMobile.ts        → viewport (padrão < 768px)
src/hooks/useImagePreload.ts    → pré-carrega uma lista de URLs de imagem
src/hooks/useStoredValue.ts     → useLocalStorageValue / useSessionStorageValue: valor persistido no navegador, sem setState em efeito (ADR 0013)
src/hooks/useIsClient.ts        → false no servidor/hidratação, true depois
src/lib/image-preload.ts        → preloadImage(src): carrega e decodifica
src/lib/brand.ts               → MARCA / MARCA_ID: nome, slogan, cores de metadados, fundos do login, nomes dos níveis e recursos por marca (ADR 0019)
src/lib/progresso.ts           → PONTUACAO_APROVACAO, FRACAO_VIDEO_ASSISTIDO, partesDoTopico e calcularStatusTopico (regra pura do status do tópico)
src/lib/video/provedor.ts      → provedorDoVideo (youtube | vimeo | bunny | null): quais vídeos entram no progresso
src/lib/quiz-scoring.ts        → avaliarTentativa: pontuação a partir do gabarito (função pura)
src/lib/auth/session.ts         → getEstadoDaSessao / getSessionUser (usuário lido do token com getClaims, sem rede, cache por requisição); exigirSessao: layouts protegidos mandam ao login se a sessão não existe mais (ADR 0038)
src/lib/safe-redirect.ts        → safeInternalPath(valor, fallback): valida destino de redirect (login e cadastro leem `?redirectTo=`, o Google leva `next`, o cadastro grava `destino_inicial` na conta para a confirmação do e-mail)
src/lib/sanitizar-html.ts       → sanitizarHtml(html): lista fechada de tags/atributos (pacote xss, sem DOM); passa por aqui todo `dangerouslySetInnerHTML` com HTML do banco (RichOrPlain, CollapsibleCaption, TopicVideoSection)
src/lib/utils.ts                → cn() (classes) e toggleInSet() (alterna item num Set sem mutar)
src/lib/modo-leve.ts           → MODO_LEVE / emModoLeve(): celular e tablet (largura < 1024 px ou toque). A página pública usa para o átomo leve (só gira e a luz das órbitas só corre enquanto a página rola, com inércia; sem desfoque nem drop-shadow) e para o popup do núcleo sem vidro fosco; no computador o giro é contínuo. O átomo também para fora da tela e com o popup aberto. Os fundos fixos (FundoPublico, FundoDeTela, DashboardFundo) têm altura em lvh, para não pular quando a barra do navegador some ao rolar
src/lib/video/thumbnail.ts      → resolveVideoThumbnail: miniatura de vídeo YouTube/Vimeo/Bunny (servidor)
src/lib/video/bunny.ts          → parseBunnyUrl, bunnyThumbnailUrl, fetchBunnyInfo (ao salvar o vídeo, lê na API do Bunny a duração e a capa enviada com o vídeo, que vai para `Video.thumbnail_url`), fetchBunnyDuration
src/lib/practica.ts             → tempos do questionário e regras de «Arma tu práctica» (filtro por disciplina, UP e matérias; URL da sessão /quizzes/practica/session)
src/components/student/QuizPlayerAmbiente.tsx → cor e fundo da matéria na tela de perguntas (imagem da área, se houver), progresso em bolhas e teclado (1–5, V, F)
src/lib/db/materias.ts          → getMateriasDosQuizzes: área, cor e fundo de cada questionário, pelos temas vinculados
src/lib/cor.ts                  → corLegivel: escurece cores de área claras demais para o texto branco (usada por CorDoCurso e nas capas geradas)
src/lib/termo.ts                → normalizarTermo: «Término cubierto» sempre com maiúscula inicial (ao gravar e ao ler; preserva pH, mRNA e letras gregas)
src/lib/motion.ts               → tokens de animação (framer-motion)
src/lib/auth/admin.ts           → isAdminUser, getAdminUser, requireAdmin (autorização, ADR 0011)
src/lib/auth/sessao-unica.ts    → aplicarSessaoUnica(user, accessToken): um aparelho por conta, encerra as outras sessões do aluno (admin fica de fora); chamada no login e no /auth/callback (ADR 0036)
src/lib/perfil.ts               → nombreDelUsuario, fotoDelUsuario, inicialesDe (ADR 0045); página `/mi-cuenta` em `app/(student)/mi-cuenta` + `components/student/cuenta/`, avatar em `components/ui/Avatar.tsx`
src/lib/auth/limite-login.ts    → iniciarTentativaDeLogin: 5 senhas erradas por e-mail + IP bloqueiam 15 min (ADR 0044)
src/proxy.ts                    → (era middleware.ts, ADR 0037) confere o token localmente com getClaims (ADR 0038) e exige login em rotas de aluno/admin (falha fechada); papel NÃO é checado aqui
scripts/check-file-sizes.mjs    → verifica limites de linhas do CLAUDE.md (catraca com file-size-baseline.json)
scripts/check-admin-actions.mjs → falha se uma server action de admin não começar com requireAdmin()
scripts/check-db-access.mjs     → falha se um arquivo fora de src/lib/ importar o Prisma (queries ficam em lib/db/)
scripts/check-colors.mjs        → falha se um arquivo ganhar literal hex (catraca com color-baseline.json)
scripts/check-module-map.mjs    → falha se um módulo não planejado de module-map.json citar arquivo que não existe
scripts/dev-marca.mjs           → `npm run dev:oxigeno`: servidor local com .env.oxigeno.local, porta 3001, build em .next/oxigeno
scripts/db-guard.mjs            → bloqueia `npm run db:migrate` se DATABASE_URL não for banco local (ADR 0012)
```
Comandos: `npm run check:size`, `npm run check:auth`, `npm run check:db`, `npm run check:colors`, `npm run check:docs`, `npm run typecheck`, `npm run lint` e `npm run check` (todos). O lint usa cache (`.eslintcache`): a primeira execução leva alguns minutos neste disco, as seguintes são rápidas.

---

## 6. Server Actions — Domínios

```
src/lib/actions/
  auth.ts                    → login, cadastro, logout, getUser
  search.ts                  → busca de conteúdo
  content-ultimo-topico.ts   → salvarUltimoTopico (usado pelo LastTopicTracker)
  content-structure.ts       → CRUD: curso, disciplina, área, tópico, capas (subir e quitar), reordenar (sem excluir)
  content-fundos.ts          → uploadFundo, removerFundo, salvarDesfoqueFundo, por curso ou área (ADR 0021; arquivos via lib/storage/upload-imagem.ts)
  content-importar-materia.ts → buscarMateriasParaImportar, criarAreaDeMateria, importarDaMateria: reaproveitar nome/cor/fundos de uma matéria de outra UP; copia os arquivos (ADR 0034; lib/storage/copiar-fundos.ts)
  (lib/storage/limpar-imagem.ts → apagarImagensSemUso: ao trocar ou apagar imagem de questão, opção, capa de quiz ou atlas, apaga do Storage o arquivo antigo se nenhuma outra imagem o usa)
  content-exclusao.ts        → resumoExclusaoAction, excluirConteudoAction: apaga o item e tudo abaixo (ADR 0020)
  content-atlas.ts           → imagens standalone + grupos de imagens
  content-tabelas.ts         → tabelas e linhas
  content-media.ts           → vídeo e artigo (upsert, deletar, salvar)
  content-video-extra.ts     → vídeos complementares do tema: salvarVideoExtra, removerVideoExtra (ADR 0032)
  progresso.ts               → marcarArtigoLido, marcarVideoAssistido, guardarPosicaoVideo (ações do aluno)
  cuenta.ts                  → guardarNombreAction: nome para mostrar do usuário da sessão (ADR 0045)
  cuenta-foto.ts             → subirFotoAction / quitarFotoAction: foto de perfil em `capas/avatares/` (ADR 0046)
  calendario.ts              → guardarEventoAction / eliminarEventoAction: datas do calendário do aluno (ADR 0047)
  cuenta-excluir.ts          → eliminarCuentaAction: o aluno apaga a própria conta (ADR 0046); cancela antes o débito automático (sem confirmação do Mercado Pago, não apaga) e leva a /cuenta-eliminada
  cuenta-contrasena.ts       → cambiarContrasenaAction: exige a senha atual; `/redefinir-senha` só vale depois do link de recuperação (ADR 0046)
  quiz-tentativas.ts         → registrarTentativaQuiz (ação do aluno: grava a tentativa; pontuação calculada no servidor)
  content-quizzes.ts         → quiz, questões, opções, vínculo com tópico, alternarPublicacaoQuiz (botão Visible/Oculto no painel do tema, via PildoraVisibilidad)
  content-quiz-imagens.ts    → upload de imagem do quiz e galeria unificada (quiz + atlas)
  content-modelos3d.ts       → Atlas 3D: modelo, autorizar e confirmar upload direto do GLB (URL assinada)
```

Todas as actions acima, exceto `auth`, `search` e `content-ultimo-topico`, começam com `await requireAdmin()`.

**Regra:** cada domínio novo → arquivo novo. Nunca misturar domínios.

---

## 7. Queries de Banco — Arquivos

```
src/lib/db/
  prisma.ts     → singleton Prisma Client
  cursos.ts     → listarCursos, getCursoPorSlug, getDisciplinaPorSlug,
                  getAreaPorSlug, getTopicoPorSlug (hierarquia completa)
  admin.ts      → queries admin (listagem, contagens, árvore completa)
  modelos3d.ts  → listarModelos3d, getModelo3dAdmin (Atlas 3D)
  exclusao-conteudo.ts → resumoExclusao, excluirConteudo: exclusão em cascata numa transação (ADR 0020)
  materias-importaveis.ts → buscarMateriasImportaveis: sugestões de matéria (uma por nome, a da UP mais antiga) com cor ou fundos
  imagens-uso.ts      → caminhosEmUso: quais imagens (questão, opção, capa de quiz, atlas, artigo) ainda usam um arquivo do Storage
  quizzes.ts    → listarQuizzes, getQuizAdmin, getQuizzesDoTopico, getQuizParaSessao, listarImagensDisponiveis
  progresso.ts  → getProgressoTopico (com posição do vídeo), registrarPosicaoVideo, getPosicoesDeVideo, getAtividadeDeVideo, registrarArtigoLido, registrarVideoAssistido, existeTopicoPublicado
  tentativas.ts → registrarTentativa, getResumoTentativas (última, melhor, total e data da última tentativa do aluno por quiz)
  continuar.ts  → getContinuarEstudio: último tema visto e o progresso da UP dele (card do painel)
  meu-progresso.ts → getMeuProgresso: curso → UP → matéria com temas completos, cuestionarios aprobados e os para repasar (faixa do painel e /mi-progreso); busca árvore, progresso e notas em uma só rodada paralela e calcula as partes dos temas em memória (montarPartes, de progresso.ts)
  cuestionarios.ts → listarCuestionarios, getCuestionario (seção do aluno, ADR 0027)
  videos.ts → listarVideos (com upSlug), getVideoDoTema, getVideosAssistidos (seção Videos do aluno)
  tentativas-login.ts → reservar, devolver e limpar a contagem de senhas erradas (`tentativas_login`, ADR 0044)
  users.ts (actualizarNombre) → nome escolhido em «Mi cuenta» (ADR 0045)
  mis-datos.ts               → getMisDatos: tudo do aluno para o download (ADR 0046)
  calendario.ts              → datas do aluno, UPs para escolher e temas do plano (ADR 0047); regras em `lib/calendario.ts` e `lib/plano-estudo.ts`, página `/plan-de-estudios` (planos em `/plan-de-estudios/planes`, pastas em `/plan-de-estudios/carpetas`) com `components/student/calendario/`
  sessoes.ts    → encerrarOutrasSessoes: apaga as outras linhas do usuário em `auth.sessions` (ADR 0036)
  users.ts      → sincronizarUsuario: mantém `users` alinhada com o Supabase Auth (usado por login e cadastro; não lança erro)
```

`pastas.ts` (Mi plan): listarPastasDoUsuario, criarPasta, atualizarPasta, excluirPasta, idsDasPastasComTopico, definirTopicoNaPasta, definirItemConcluido, listarItensDaPasta. `progresso.ts` também tem getStatusDosTopicos e getPartesDosTopicos e montarPartes (a conta pura, usada também por meu-progresso.ts).

No cliente: `lib/sons.ts` (sons por Web Audio) e `hooks/useSom.ts` (ligar e desligar, lembrado no aparelho).

**Pendentes:** `simulacoes.ts`. `npm run check:db` falha se um arquivo fora de `src/lib/` importar o Prisma (hoje sem exceções).

---

## 8. Dependências entre Módulos

```
foundation.env
  └── foundation.supabase
  └── foundation.prisma

foundation.prisma
  └── lib/db/* (todas as queries)

foundation.supabase
  └── auth.* (login, cadastro, sessão)
  └── middleware

lib/db/cursos.ts (+ disciplinas.ts, areas.ts, topicos.ts: uma por entidade)
  └── student.disciplinas (DisciplinaAreas, AreaTopicos)
  └── student.topico (TopicoPage)
  └── admin.content (ContentTree + panels)

lib/actions/content-structure.ts
  └── admin panels: ContentTree, CursoPanel, DisciplinaPanel, AreaPanel, TopicoPanel, SectionToggle

lib/actions/content-atlas.ts
  └── AtlasBlocksManager, GrupoImagensCard, ImageLegendaEditor

lib/actions/content-tabelas.ts
  └── TabelasCard

lib/actions/content-media.ts
  └── TopicoPanel (vídeo), ArtigoEditor

hooks/useIsMobile.ts
  └── AreaTopicos, DisciplinaAreas, TablasSection, StudentHeader, + todos os componentes responsivos

layout.student → student.dashboard → student.disciplinas → student.topico
layout.admin → admin.content → [panels] → [server actions] → [lib/db]
```

---

## 9. Variáveis de Ambiente (lib/env.ts)

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente Supabase (browser) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cliente Supabase (browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Cliente Supabase admin (server only) |
| `SUPABASE_SECRET_KEY` | Opcional, server only: repassa o IP do aluno ao Supabase Auth (`lib/auth/acesso-auth.ts`, ADR 0040) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Opcionais: CAPTCHA das telas de conta (`components/auth/Captcha.tsx`, `lib/auth/captcha.ts`, ADR 0041) |
| `NEXT_PUBLIC_LOGIN_GOOGLE` | `1` mostra o botão do Google (ADR 0042) |
| `DATABASE_URL` | Prisma (pooled) |
| `DIRECT_URL` | Prisma (direto — migrações) |
| `MUX_TOKEN_ID` | API Mux |
| `MUX_TOKEN_SECRET` | API Mux |
| `MUX_WEBHOOK_SECRET` | Verificação de webhook Mux |
| `BUNNY_STREAM_API_KEY` | Chave da biblioteca Bunny Stream (só servidor; a de solo lectura basta): lê a duração e a capa do vídeo ao salvar |
| `BUNNY_CDN_HOSTNAME` | Domínio de entrega da biblioteca Bunny (ex.: vz-xxxx.b-cdn.net): monta a URL da capa |
| `NEXT_PUBLIC_BRAND` | Marca do deploy: `osmo` (padrão) ou `oxigeno` (`lib/brand.ts`, ADR 0019) |

---

## 10. Tabelas do Banco (Prisma Schema)

```
users                → alunos e admins (role: STUDENT | ADMIN)
cursos               → cursos (slug, nome, capa_url)
disciplinas          → disciplinas de um curso (slug, cor_acento, icone)
areas                → áreas de uma disciplina (slug, capa_url, capa_url_light)
topicos              → tópicos de uma área (slug + flags: video_ativo, artigo_ativo, atlas_ativo, tabelas_ativo)
videos               → URL YouTube/Vimeo ou mux_playback_id por tópico
artigos              → content JSON (Tiptap) por tópico
imagens              → imagens standalone do atlas (ordem, url, legenda)
grupos_imagens       → grupos de carrossel (título, modo_legenda)
imagens_grupo        → imagens dentro de um grupo (ordem, url, legenda)
tabelas              → tabelas por tópico (titulo, tipo, cabecalhos JSON)
linhas_tabela        → linhas de uma tabela (categoria, conteudo, valores_extra JSON)
progresso_topicos    → video_assistido, video_posicao_seg (onde parou), artigo_lido, simulacoes_concluidas por (user, topico)
tentativas_quiz      → histórico de quizzes do aluno (pontuação calculada no servidor)
tentativas_login     → senhas erradas por hash de e-mail + IP (ADR 0044)
pastas               → pastas do aluno (pai_id, nivel 1..3, niveis_max 1..3 escolhido na raiz, nome, descricao); RLS ligado, sem acesso direto do cliente
itens_pasta          → referência pasta ↔ tópico + concluido (um tópico pode estar em várias pastas)
simulacoes           → biblioteca de simulações reutilizáveis (tipo, config JSON)
topico_simulacoes    → vinculo simulação ↔ tópico
quizzes              → quiz independente (titulo, capa_url, publicado)
topico_quizzes       → vínculo N:N tópico ↔ quiz
questoes             → questões de um quiz (tipo, enunciado, imagem_url, termo, explicacao)
opcoes               → opções de uma questão (texto, imagem_url, correta)
```

---

## Mi plan (ADR 0016)

- Rota `/mi-progreso` (`?curso=slug`): progresso do aluno por curso, UP e matéria e cuestionarios para repasar; o painel tem a faixa que leva a ela.
- Rotas: `/plan-de-estudios` (calendário, ADR 0047), `/plan-de-estudios/planes` (planos por parcial), `/plan-de-estudios/carpetas` (pastas da raiz) e `/plan-de-estudios/[pasta]` (subpastas e tópicos salvos).
- Actions (`lib/actions/pastas.ts`, públicas do aluno): criarPastaAction, atualizarPastaAction, excluirPastaAction, salvarTopicoNaPastaAction, marcarItemConcluidoAction.
- Componentes em `components/student/pastas/`; o marcador do cabeçalho do tópico é `SalvarTopicoButton` (via `SalvarTopicoSlot` no `TopicHeader`). Editar e eliminar: botões na página da pasta e menu de três pontos sobre cada card (`PastaAcoes`, variantes `botoes` e `menu`); em pasta da raiz o formulário também muda a profundidade (`atualizarPasta` valida pela árvore). Na pasta do último nível da árvore (onde ficam os conteúdos) a página mostra `BuscadorTemasPasta`, que usa `buscarTopicosPaginado` (20 por página, com total; busca pelo radical das palavras em `lib/busca-topicos.ts`, então "anatomia" acha "anatómicos") e agrega o tema direto à pasta. Capa das pastas da raiz: `MARCA.recursos.capaMiPlan` (imagens da Osmo); sem ela (Oxígeno) o card usa `CapaPastaGerada`, um átomo com órbitas desenhado em SVG, sem imagem. Selo de status compartilhado: `student/StatusBadge.tsx`. `ConfirmModal` agora vive em `components/ui/`.

---

## Atlas 3D (ADR 0017)

- Admin: `/admin/modelos-3d` (lista) e `/admin/modelos-3d/[id]` (arquivo + pré-visualização + dados). O GLB sobe direto do navegador ao bucket `modelos-3d` com URL assinada (`Modelo3DUpload` → `autorizarUploadModelo3d` / `confirmarUploadModelo3d`).
- Visualizador: `student/ModeloViewer.tsx` (`<model-viewer>`, carrega a biblioteca só no cliente).
- Tabelas: `modelos_3d`, `pontos_modelo_3d`, `topico_modelos_3d`. Vínculo com o tópico: `Modelo3DLinker` no painel do tópico (admin). Aluno: seção "Explora en 3D" (`TopicAtlas3DSection`), alimentada por `getModelos3dDoTopico` numa consulta separada que falha em silêncio (se as tabelas não existem, a seção some e a página do tópico segue normal). Pontos: `PontosEditor` (admin: gira o modelo, clica na superfície para criar o ponto; depois arrasta o ponto para movê-lo, ajusta giro e zoom e pulsa «Guardar punto»: grava posição, normal e a câmera da tela, incluindo o campo de visão `fov`, e é exatamente o que o aluno vê ao clicar no ponto; título e texto por ponto; excluir) com actions em `content-modelos3d-pontos.ts`; `ModeloViewer` desenha os pontos numerados e move a câmera até o ponto escolhido (aluno e admin usam o mesmo componente). Regras de formato em `lib/pontos3d.ts`.

## Novedades (ADR 0018)

- Aluno: sino no header (`layout/header/NovedadesBell.tsx`, desktop na barra utilitária e celular ao lado do hambúrguer) e página `/novedades` (20 por vez, botão "Ver más" via `cargarMasNovedades` e `NovedadesLista`). Itens desenhados por `student/novedades/NovedadItem.tsx`. O layout do aluno carrega `getNovedadesDelAlumno` e, se as tabelas não existem, o sino fica vazio.
- Admin: `/admin/glosario` (lista com busca e páginas de 20, criar, editar, excluir; `GlosarioAdmin`; actions `guardarTermoDoGlossario` e `excluirTermo` em `lib/actions/content-glossario.ts`).
- Admin: `/admin/novedades` (formulário: tipo, etiqueta, título, resumo, tema; lista com excluir). Ao escolher o tema, `admin/CamposTemaNovedad` põe o título e a descrição curta dele nos campos, sem trocar texto digitado. Actions em `lib/actions/content-novedades.ts` (admin); `lib/actions/novedades.ts` → `marcarNovedadesVistasAction` (aluno).
- Regras puras (tipos, rótulos, âncora da seção, formato de data) em `lib/novedades.ts`; consultas em `lib/db/novedades.ts`.
- Tabelas: `novedades`, `novedades_vistas` (última abertura do sino por aluno).

### Accesos (ADR 0049, só Oxígeno: `recursos.controleDeAcesso`)

- Admin: `/admin/accesos`: um cartão por aluno com as matérias dentro (vencimento e selo Pago, Manual ou Débito automático), filtros em bolhas com contador (Activos, Vencen pronto, Vencidos, Pagos, Manuales, Débito automático), busca e «Cargar más» de 30 em 30, tudo no endereço (`?filtro=&q=&mostrar=`) e feito no servidor (`lib/db/accesos-lista.ts`). «Dar acceso» abre o formulário num modal (`BotonDarAcceso`). Quitar uma matéria apaga as linhas dela de todas as origens. Também reenviar convite e mudar vencimento. Componentes em `components/admin/accesos/`; painel financeiro em `/admin/finanzas` com consultas em `lib/db/finanzas.ts` (valores brutos, pesos e reais separados); actions em `lib/actions/content-accesos.ts`; consultas em `lib/db/accesos.ts`; datas em `lib/accesos.ts`; convite em `lib/auth/convidar.ts` (modelo «Invite user» do Supabase). Quem já tem conta e não tinha acesso recebe `lib/email/acceso-liberado.ts` (Resend, variável `RESEND_API_KEY`; HTML gerado por `supabase/emails/gerar.py`).
- Ainda não há bloqueio de conteúdo: a tabela `accesos` só registra.

## Marcas: Osmo e Oxígeno (ADR 0019)

Guia de operação (deploys, migrations nos dois bancos, e-mails): [oxigeno.md](oxigeno.md).

- Um código, dois deploys. `NEXT_PUBLIC_BRAND` escolhe a marca; `lib/brand.ts` tem o que muda (textos, metadados, login, níveis, recursos).
- Cores: `<html data-brand>` + blocos `:root[data-brand="oxigeno"]` em `globals.css` (mesmos tokens, incluindo `--auth-*` das telas de login, `--logo-texto` e `--splash-imagem`).
- Logo: `BrandLogo` → `OsmoLogo` | `OxigenoLogo`. Ícones: `IconeDaMarca` em `apple-icon.tsx` e `/icons/pwa-*`; favicon via `metadata.icons`.
- Cor por nível (Oxígeno): os layouts de `cursos/[curso]`, `[disciplina]` e `[area]` renderizam `student/CorDoCurso.tsx` com a `cor_destaque` do próprio nível (`getCorDoCurso` em `lib/db/cursos.ts`, `getCorDaDisciplina` em `disciplinas.ts`, `getCorDaArea` em `areas.ts`). O `<style>` mais interno ganha: vale a cor mais específica (área > UP > disciplina), inclusive nos temas da área. Nível sem cor herda a de cima. O mesmo `<style>` leva `--marca-nivel` com o nome do nível (minúsculas, siglas mantidas), que o logo do `StudentHeader` escreve embaixo do "o₂" (`BrandLogo mostrarNivel` → `OxigenoLogo`, classe `.logo-nivel` em `globals.css`). Assim o nome é sempre o do nível que deu a cor; fora de um curso com cor, não aparece nada.
- Fundo por curso/disciplina e por área (ADR 0021): `student/FundoDeTela.tsx` é renderizado pelo layout de `cursos/[curso]` (`getFundoDoCurso`), pelo de `[area]` (`getFundoDaArea`) e pelo `DisciplinaAreas` (área selecionada na página da UP); admin em `admin/panels/FundoUploadSection.tsx` (dentro do `CursoPanel` e do `AreaPanel`), constantes em `lib/fundos.ts`.
- UPs dentro do curso (ADR 0023): `cursos.exibicao_disciplinas` escolhe entre a lista do `CursoDisciplinas` e `student/DisciplinasStories.tsx` (classe `.stories-ups`); a capa vertical é enviada no `DisciplinaPanel` (`uploadCapaVerticalDisciplina`).
- Arquivos da Oxígeno em `public/oxigeno/` (logos SVG, ícone, fundos do login e da abertura).
- Nomes dos níveis: `nomeDoNivel(nivel, { plural | quantidade, minusculo })` e `novoNivel(nivel)` ("Nuevo curso" / "Nueva UP"), de `lib/brand.ts`. Osmo: Curso / Materia / Unidad / Tópico; Oxígeno: Disciplina / UP / Área / Tema. Na área do aluno o tópico é sempre "tema" (texto fixo).
- Situación problema (Oxígeno, `recursos.situacaoProblema`): a `descricao` da disciplina (UP) é salva como HTML pelo `MiniEditor` no `DisciplinaPanel` e aparece no topo da página da UP (`student/SituacionProblema.tsx`, via prop `destaque` do `DisciplinaAreas`). Prévias e busca usam `textoSemHtml` (`lib/utils.ts`).
- Banco da Oxígeno: projeto Supabase próprio, mesmas migrations. Migration nova precisa ser aplicada nos dois.

## Recuperação de senha e e-mails de autenticação

- `/recuperar-senha` → `solicitarRecuperacaoAction` (`resetPasswordForEmail`, não revela se o e-mail tem conta). O link do e-mail passa por `/auth/confirm?type=recovery` (tela com botão; `confirmarEnlaceAction` faz `verifyOtp`, qualquer aparelho, ADR 0039; o `/auth/callback?next=/redefinir-senha` antigo continua); link vencido volta para `/recuperar-senha?erro=enlace`. Ao trocar a senha, as outras sessões são encerradas. O layout protegido (`exigirSessao`, ADR 0038), ao ver `session_not_found`, manda ao `/login?motivo=sesion-cerrada` (aviso: a sessão foi encerrada por outro login ou troca de senha).
- `/redefinir-senha` → `redefinirSenhaAction` (`updateUser` com a sessão aberta pelo link; nunca id do cliente).
- `/verificar-email` → "Reenviar" chama `reenviarConfirmacaoAction` (`auth.resend`).
- Endereço dos links: `lib/auth/origem.ts` (`NEXT_PUBLIC_APP_URL` ou a origem da requisição).
- Modelos HTML dos e-mails (confirmação, nova senha, troca de e-mail, convite, link mágico): `supabase/emails/<marca>/`, gerados por `supabase/emails/gerar.py`, colados à mão em Supabase → Authentication → Emails → Templates. Oxígeno envia por SMTP do Resend (`no-reply@oxigenocurso.com`); o logo do e-mail é PNG no bucket `capas` (`marca/logo-email.png`).

## Termos marcados no artigo (ADR 0030)

- Editor: `ArtigoEditor` → `EnlaceModal` (tema ou definição, aba de definição em `EscolherDefinicao`) → actions em `lib/actions/content-glossario.ts` → `lib/db/glossario.ts`
- Aluno: `TopicSections` → `ArtigoComEnlaces` (servidor, busca os destinos) → `ArtigoRenderer` → `PopupDeEnlace`
- Marcas em `components/editor/marcas-de-enlace.ts`; estilo `.enlace-tema` / `.enlace-definicion` em `globals.css`

## Importar conteúdo do tema (admin)

- `NovaAreaForm` (na ContentTree) e `AreaPanel` → «Importar de otra materia» (`CampoBuscaMateria`, `panels/ImportarDeMateria.tsx`): copia nome/cor/fundos de outra UP (ADR 0034)
- `TopicoPanel` → card «Importar contenido» (`components/admin/ImportarConteudo.tsx`)
- Copiar prompt: `lib/importacao/prompt.ts` (texto base + formato pedido)
- Revisar e importar: `lib/actions/content-importacao.ts` → `lib/importacao/ler.ts` (lê a resposta) e `converter.ts` (HTML, Tiptap e marcas do glossário) → `lib/db/importacao.ts` (uma transação)
- Nada é publicado: o tema mantém o estado e o questionário entra oculto. Parte que já tem conteúdo vem desmarcada

## Visibilidade no painel do tema (admin)

- Cabeçalho: **Publicado / Borrador** do tema (`alternarPublicacaoTema`); o aluno só vê seções de tema publicado
- Cada card de conteúdo: **Visible / Oculto**. Cuestionarios e Atlas 3D usam o «publicado» do próprio item, que vale para todos os temas
- Componentes: `components/admin/VisibilidadeDoTema.tsx`, `SectionToggle.tsx`, `PildoraVisibilidad.tsx`

## Telas de erro

`app/not-found.tsx` e `app/error.tsx` (tela inteira), os mesmos dentro de `app/(student)/` (com o menu) e `app/global-error.tsx` (falha no layout raiz). Visual em `components/layout/erro/`.

## Conquistas do aluno (ADR 0048)

```
lib/conquistas.ts                  → catálogo e textos (puro)
lib/conquistas-cliente.ts          → avisarProgresso / marcarOcupado (vídeo e cuestionario)
lib/db/conquistas.ts               → mede o aluno, grava o que é novo, marca como visto
lib/actions/conquistas.ts          → revisarConquistas / marcarConquistasVistas (sessão)
components/student/conquistas/     → Celebrador (no StudentLayout), AvisoDeConquista, PopupDeConquista, SeloDeConquista
```

Nível e galeria (fase 2): `lib/niveis-aluno.ts` (limiares e cálculo), `conquistas/NivelNaSaudacao` (boas-vindas do `/dashboard`), `conquistas/NivelDoAluno` e `GaleriaDeConquistas` (`/mi-progreso`).

## Prova gratuita (Oxígeno, ADR 0050)

Desligada sem `PRUEBA_GRATIS=1`. `lib/auth/acceso-contenido.ts` (`estadoDeAcesso`) decide o que o aluno vê e é chamado pelas páginas de tema, vídeo, cuestionario, sessões de cuestionario e pela action do PDF. `components/student/prueba/`: `PruebaGratis` (contador e popup, no layout do aluno; pulso em `lib/actions/prueba.ts`) e `ContenidoBloqueado`. Regras em `lib/prueba.ts`, consultas em `lib/db/prueba.ts`.

**`/planes`** (Oxígeno): «Tu suscripción» (`components/student/planes/MiSuscripcion.tsx`, com `CuentaRegresiva` na prova) e o carrinho da página inicial (`CarritoDelAlumno` sobre `MontePlano`): pesos semestral/anual paga pelo Mercado Pago, o resto abre o WhatsApp. Com `?materias=&plazo=&moneda=` (vindo da página inicial) o carrinho abre montado. Chega-se pela barrinha («Suscripción»), pelo menu do avatar («Planes»), pela gaveta do celular e pelo «Inscribirme» da prova. `AccesoNuevo` + `FelicitacionDeCompra`, no layout do aluno, dão parabéns quando um acesso é liberado ou renovado (uma vez por aparelho, em `localStorage`).
## Pagamentos (ADR 0051)

`pagarConMercadoPago` (`lib/actions/pagos.ts`) cria a linha em `pagos` (`lib/db/pagos.ts`) e a preferência do Checkout Pro (`lib/pagos/mercadopago.ts`) e devolve o endereço de pagamento; o carrinho da Planes usa isso em pesos, semestral ou anual, quando `MERCADOPAGO_ACCESS_TOKEN` existe. `/api/pagos/mercadopago` recebe o aviso e `/planes/pago` é a volta; os dois chamam `confirmarPagamentoMercadoPago` (`lib/pagos/confirmar.ts`), que confere na API e chama `aplicarConfirmacao` (libera o acesso com `origem = "pago"`, uma vez só).

Em reais, com `ASAAS_API_KEY`, o carrinho abre `PagarConPix` (`components/student/planes/`): o aluno informa o CPF (validado em `lib/cpf.ts`), `pagarConPix` (`lib/actions/pagos-pix.ts`) calcula o valor pela cotação do dia, busca ou cria o cliente no Asaas, cria a cobrança Pix e devolve o QR e o copia e cola (`lib/pagos/asaas.ts`). A janela chama `estadoDoPix` a cada 5 s; ele e o aviso `/api/pagos/asaas` (token em `asaas-access-token`) chamam `confirmarCobrancaAsaas` (`lib/pagos/confirmar.ts`), que confere na API e chama `aplicarConfirmacao`.

Mensal em pesos é débito automático: o carrinho abre `ConfirmarSuscripcion` (o aluno confere o e-mail da conta do Mercado Pago) e `suscribirseConMercadoPago` (`lib/actions/suscripciones.ts`) cria a linha em `suscripciones` (`lib/db/suscripciones.ts`) e o `/preapproval`. O aviso (`subscription_preapproval` e `subscription_authorized_payment`) e a volta (`/planes/pago?suscripcion=`) chamam `sincronizarSuscripcion` (`lib/pagos/suscripcion.ts`): atualiza o status e cada cobrança aprovada vira um `pagos` mensal aplicado uma vez. Em «Tu suscripción», `SuscripcionMensual` mostra o débito vigente com o botão «Cancelar suscripción» (`cancelarSuscripcion`). `lib/pagos/pedido.ts` confere as matérias do pedido para as duas actions.
