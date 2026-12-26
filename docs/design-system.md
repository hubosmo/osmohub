# Osmo — Design System (regras de uso)

> Complementa `brand.md` (identidade e paleta). Este documento diz **como aplicar** nos componentes: raio, motion, estados e padrões. Antes de criar qualquer tela ou componente, ler a seção 8.

Fonte dos tokens: `src/app/globals.css` (variáveis em `:root.dark` / `:root.light`). Fonte do movimento: `src/lib/motion.ts`.

---

## 1. Cor

- **Nunca hardcodar cor.** Usar as variáveis: `var(--bg-base | --bg-surface | --bg-elevated | --bg-subtle)`, `var(--border | --border-subtle)`, `var(--text-primary | --text-secondary | --text-muted)`, `var(--accent | --accent-hover | --accent-subtle)`, `var(--success | --warning | --error)`.
- Fundo da página: `--bg-base`. Cards e painéis: `--bg-surface`. Dropdowns, modais e barras: `--bg-elevated`.
- Feedback de acerto/erro usa `--success` e `--error`, não `#22C55E` / `#EF4444`.
- Cor de acento por disciplina vem do banco (`cor_acento`) e é passada como prop, não fixada no componente.
- Sobre imagens, usar `--capa-overlay` para legibilidade do texto.

## 2. Tipografia

Montserrat (carregada em `app/layout.tsx`). Títulos 700, subtítulos 600, corpo 400, labels e UI 500. Rótulos em maiúsculas levam `tracking-wide` ou `tracking-widest`.

**Título capa** (`TituloCapa`, só com `MARCA.recursos.tituloCapa`): duas formas arredondadas na fonte das capas, a de cima em minúsculas e a de baixo em MAIÚSCULAS. Todo título capa tem o reflexo nas letras: o texto de cada forma vai dentro de `<span className="texto-reflexo">` (o `TituloCapa` já faz isso). O reflexo é exclusivo de título e nome em destaque: botão não tem. Variantes, pelo nome com que são pedidas:

| Nome | Classe | Onde |
|---|---|---|
| Título capa | `.titulo-capa` | Título de tela ou seção («lo que vas a / ESTUDIAR») |
| Título capa de número | `.titulo-capa-numero` | Palavra pequena em cima e número grande embaixo («up / 01»). Pronto para uso; nenhuma tela usa hoje |
| Selo | `.titulo-capa-selo` | Versão pequena montada na borda de um cartão («situación / PROBLEMA») |
| Chamada | `.titulo-capa-chamada` | Título principal da página inicial, com a de baixo maior |

O título de cada página do menu (Videos, Cuestionarios, Simulaciones, Mi plan) usa `TituloDePagina`: título capa onde a marca o tem, `h1` simples nas outras. Página nova do menu segue o mesmo componente.

**Dicas (tooltip)**: botão de ícone ou bolinha sem texto leva `<Dica texto="…">` (`components/ui/Dica.tsx`), não o atributo `title` do navegador, que não aceita estilo. Texto de uma linha que pode ser cortado usa `TextoTruncado` (a dica só aparece quando o texto está cortado). O elemento de dentro mantém o próprio `aria-label`: a dica é só reforço visual. Fica no `body`, então não é cortada por cards com overflow oculto. No celular não há hover, então não aparece.

## 3. Raio de borda

| Elemento | Classe | Observação |
|---|---|---|
| Botões, inputs, selects | `rounded-lg` | Mesma classe nos dois: lado a lado nunca devem divergir |
| Cards, painéis, itens de lista | `rounded-xl` | |
| Modais, cartões de destaque, cards de resultado | `rounded-2xl` | Elemento "principal" da tela |
| Badges, chips de filtro, avatares, spinners | `rounded-full` | |
| Campos e opções do formulário de datas (calendário) | `rounded-full` | Exceção pedida pelo dono do produto |
| Detalhes internos pequenos | `rounded-md` | Evitar `rounded-sm` |

**Exceção na Oxígeno** ([ADR 0026](decisions/0026-identidade-das-capas-na-interface.md)): botões de ação (`.btn-capa`) e menus e buscas (`.canto-pilula`) são pílulas. Na Osmo vale a tabela.

Uso atual no código: `rounded-lg` 109, `rounded-xl` 75, `rounded-full` 54, `rounded-md` 22, `rounded-2xl` 16, `rounded-sm` 5. A regra acima segue o `brand.md` (botão 8 px, card 12 px) e a padronização do login feita em 2026-10-15.

## 4. Espaçamento

Unidade base de 4 px. Gaps de conteúdo 24 px (desktop) e 16 px (mobile). Largura máxima de conteúdo 1280 px. Preferir `gap` a margens entre irmãos.

## 5. Movimento (`src/lib/motion.ts`)

| Token | Uso |
|---|---|
| `FAST` (150 ms) | Dropdowns e microinterações |
| `STANDARD` (220 ms) | Acordeões e painéis inline |
| `SMOOTH` (300 ms) | Slides e trocas maiores |
| `MODAL_BACKDROP` + `MODAL_PANEL` + `MODAL_TRANSITION` | Modais |
| `DROPDOWN` + `DROPDOWN_ORIGIN` | Menus |
| `ACCORDION_OPEN / CLOSE / STYLE` | Expandir e recolher |
| `LIST_CONTAINER` + `LIST_ITEM` | Listas com entrada escalonada |

Regras:
- Troca de página é só fade-in (`PageTransition`). Não usar `AnimatePresence` em volta de `children` de página ([ADR 0007](decisions/0007-transicao-de-pagina-fade-simples.md)).
- `AnimatePresence` é para elementos que ficam montados até a saída terminar (modais, menus, acordeões).
- Respeitar `prefers-reduced-motion` em animações novas.
- Botão de ação leva a classe `.btn-capa` (na Oxígeno: pílula, com a fonte do sistema). Todo botão já toca a bolha; card clicável leva `data-som="cartao"` (bolha dupla e contorno de luz, ver seção 6), botão dentro de card `data-som="clique"` e trecho com som próprio `data-som="nenhum"`. Menus e campos de busca levam `.canto-pilula`; caixas de conteúdo mantêm cantos suaves.
- Sem conteúdo ou busca vazia: usar `student/EstadoVazio`, nunca um parágrafo solto; dar uma saída quando houver.
- Sons só por `tocarSom` (`lib/sons.ts`), que respeita o botão «Sonido».
- Entrada em cascata por CSS: classe `.entra` com `--ordem` no elemento (`globals.css`); usada nas telas do aluno (`cascata(n)` de `lib/motion.ts`). Junto dela: `.barra-enche`, `.anel-enche`, `.selo-salta`, `.traco-cresce`.
- Não criar duração ou easing avulso: usar ou acrescentar um token em `motion.ts`.

## 6. Padrões de interação

**Hover dos botões** (`.btn-capa`, em `globals.css`): «subir e acender». Sobe 2px com brilho uniforme em volta, na cor de destaque (forte se o texto é branco, fraco no secundário, que acende a borda) e afunda no clique. Seta no texto vai dentro de `<span className="btn-seta">`. Não escrever hover próprio em botão de ação.

**Botão de ação (primário e secundário):** usar `components/ui/LoadingButton.tsx` (`variant="primary" | "secondary"`). Primário: fundo `--accent`, texto branco, `rounded-lg`, `font-semibold`, `py-3`. Secundário: transparente, borda `--border`, texto `--text-secondary`, mesmo raio e altura.

**Estado de carregamento de ação** (login, "Volver al tema", salvar): `<LoadingButton loading={...} loadingText="Entrando…">`. Ao ficar `loading`, o botão desabilita, mostra o spinner e troca o texto por um gerúndio, com opacidade reduzida. Nunca deixar o clique sem resposta visual. Em botões novos de ação, não escrever `<button>` + `Loader2` à mão.

**Input:** altura e raio iguais ao botão (`rounded-lg`), borda `1.5px solid var(--border)`, foco com borda `--accent` e anel `0 0 0 3px` em acento com 12% de opacidade, ícone à esquerda. Referência: `components/auth/AuthInput.tsx`.

**Modal:** usar `components/ui/Modal.tsx` (props `open`, `onClose`, `label`, `maxWidth`, `panelClassName`, `panelStyle`, `zIndex`). Ele já traz o fundo escuro (`rgba(0,0,0,0.6)`), a animação (`MODAL_BACKDROP` + `MODAL_PANEL`), o clique fora e a tecla Escape para fechar, e `role="dialog"` com `aria-modal`. Painel `rounded-2xl`; para conteúdo longo passe `panelStyle={{ maxHeight: "90dvh", overflowY: "auto" }}`. Não escrever `fixed inset-0` à mão. Referência: `TopicQuizSection.tsx`.

**Imagem que carrega** (atlas, capas): skeleton com a altura do container, fade-in de 200 ms quando pronta, preload das vizinhas em carrosséis com `useImagePreload(urls)` (`hooks/`) e `preloadImage(src)` (`lib/image-preload.ts`) ([ADR 0008](decisions/0008-imagens-do-atlas-preload-decode.md)).

**Vidro fosco** (superfície semitransparente sobre um fundo com imagem ou sobre a página): usar `VIDRO_FOSCO` de `components/ui/vidro-fosco.ts` no `style`. Hoje: boas-vindas do dashboard, menu lateral do celular e barras de navegação (breadcrumb) de todas as telas do aluno e barra superior do header (numa camada `absolute`, para não prender os menus). Barra nova desse tipo também usa. Popup com vidro usa `VIDRO_FOSCO_JANELA` (mais opaco, por causa do véu escuro); hoje: configuração do questionário no tópico e do «Arma tu práctica». Não repetir `backdropFilter` à mão.

**Sombra do card no tema claro**: `globals.css` dá uma sombra inferior discreta aos cards clicáveis (`data-som="cartao"`) e aos que levam `.sombra-cartao` (card que não é clicável, como o de «Arma tu práctica» ou o resumo de «Mi progreso»). No tema escuro não há sombra. Card com `hover:shadow-*` próprio fica de fora, para não perdê-la. Não criar `box-shadow` à mão em card novo.

**Capas com imagem por tema**: usar `ThemeAwareCapa`, que põe as duas imagens na página e deixa o CSS esconder a do outro tema (`.capa-escura` / `.capa-clara`); a troca de tema é instantânea. Quando a imagem muda por estado de JavaScript (como no card «Continúa donde lo dejaste»), pré-carregar as duas com `useImagePreload`. Nunca trocar o `src` só depois de o tema mudar.

**Contorno de luz** ([ADR 0028](decisions/0028-contorno-de-luz-e-reflexo-nos-cards.md)): vem de `globals.css` para card clicável (`data-som="cartao"`), card que só tem botão dentro (`.borda-luz`) e campo de busca (`.busca-campo`, quando selecionado), também usado nos campos de login e cadastro (`AuthInput`). Não criar `hover:border-*` nem borda de foco própria nesses elementos; `--tema-cor` troca a cor inicial.

**Reflexo nas capas:** usar `components/student/CapaReflexo.tsx` (o card pai tem a classe `group`; `ordem` = posição na lista), só sobre imagem. No computador passa no hover; no toque passa sozinho ao carregar.

**Barra de rolagem** (`html` e `.rolagem-sistema`, em `globals.css`): fina, arredondada, sem setas, na cor `--accent`. A da página já vem pronta. Em quadro interno que rola (lista, painel, menu), acrescentar a classe `rolagem-sistema`. Como usa `--accent`, nas telas de uma matéria ela ganha a cor da matéria (`CorDoCurso`) e, nas demais, a cor padrão da marca. Não escrever `scrollbar-color` à mão.

**Responsividade:** prefixos (`sm:`, `md:`, `lg:`) para ajustes só de aparência; `useIsMobile()` quando muda estrutura ou comportamento ([ADR 0002](decisions/0002-viewport-via-hook.md)).

**Reflexo nas letras** (`.texto-reflexo`, em `globals.css`): um brilho azul gelo e lilás atravessa o texto **uma vez**, ao entrar. É para título ou nome que se quer destacar, não para texto corrido nem botão; no máximo alguns por tela, em sequência. Envolver só o texto (`<span className="texto-reflexo">`), nunca o elemento que tem fundo. `--letra` informa a cor normal do texto (padrão `--text-primary`) e `--atraso` quando passa, para esperar a entrada do elemento. Com «reduzir movimento» não anima. Em uso: chamada e legenda do átomo na página inicial. O logo animado da Oxígeno tem o mesmo reflexo, desenhado no próprio SVG (`OxigenoLogo`).

## 7. Textos

Todo texto visível em espanhol latino ([ADR 0001](decisions/0001-idioma-es-419.md)). Botão diz o que faz ("Comenzar", "Volver al tema"). Erro diz o que houve e como resolver.

## 8. Antes de criar UI nova

1. O padrão já existe? Procurar na seção 6 e em `components/student/` e `components/ui/`. Reusar antes de criar.
2. Cores só por variável; raio pela tabela da seção 3.
3. Mesmo bloco em 2 lugares: extrair antes do 3º (`CLAUDE.md`).
4. Estado de loading, vazio e erro definidos, não só o caminho feliz.
5. Funciona em tema claro e escuro.
6. Arquivo dentro dos limites de tamanho (`CLAUDE.md`).

---

## 9. Estado atual e dívida (medido em 2026-11-05)

**Componentes base não adotados.** `components/ui/` (shadcn) quase não é usado: `button` é importado em 1 arquivo, `sonner` em 1, e `input`, `card`, `badge`, `dialog`, `skeleton`, `separator`, `dropdown-menu` em 0. Em contrapartida há 153 `<button>` e 59 `<input>` escritos à mão com estilo inline. É daqui que nascem divergências visuais. Caminho recomendado, sem reescrever tudo de uma vez: criar `Button`, `Input` e `Modal` próprios do Osmo seguindo a seção 6 (ou adaptar os de `ui/`), e migrar por tela quando ela for tocada.

**Cor hardcoded.** Em 2026-11-06, 41 usos em `style` das cores de acento e de estado (acerto, erro, aviso) em 10 arquivos passaram para `var(--accent)`, `var(--success)`, `var(--error)` e `var(--warning)` (transparências com `color-mix`). Efeito visível: no tema claro, verde, vermelho e âmbar agora seguem os tokens (`#16a34a`, `#dc2626`, `#d97706`, mais escuros que no escuro), como o `brand.md` define. Restam 94 literais hex em 24 arquivos, travados por `npm run check:colors` (nenhum arquivo pode ganhar hex): a paleta própria das telas de auth (`useAuthTheme`, `AuthInput`, páginas), o SVG do Google e da marca, os ícones do PWA, o splash (aparece antes do tema), `themeColor`, e cores que vêm do banco (`cor_destaque`) ou são concatenadas com sufixo de transparência em hex. Ao migrar um deles, rode `npm run check:colors -- --write-baseline` para baixar o teto.

**Modais.** Os 4 modais que eram feitos à mão (`ConfirmModal`, `QuizImagePicker`, `TopicQuizSection`, `AdminNavGuard`) passaram a usar `ui/Modal` em 2026-11-06. Antes tinham fundo com 4 opacidades diferentes (0,5 a 0,65), `z-index` próprios, só 3 de 4 animavam, e nenhum fechava com Escape nem declarava `role="dialog"`. O `ConfirmModal` passou a animar e a ignorar fechamento enquanto a ação está em andamento. Ainda existe `ui/dialog.tsx` (shadcn), sem uso: remover ou adotar.

**Spinner e loading.** `animate-spin` aparece em 9 arquivos com variações de tamanho e texto. O `LoadingButton` já existe e é usado no login e em "Volver al tema"; os demais botões com spinner (`ConfirmModal`, `QuestaoRow`, `QuizImagePicker`, `verificar-email`) devem migrar quando forem tocados.

**Lint.** Zero erros e zero avisos, com `--max-warnings 0` (eram 18 erros e 26 avisos antes de 2026-11-05; ver [ADR 0013](decisions/0013-estado-no-navegador-sem-setstate-em-efeito.md)). Exceção deliberada: 4 usos de `<img>` em capas vindas do Supabase Storage (`CapaUploadSection`, `AreaTopicos`, `DisciplinaAreas`, `ThemeAwareCapa`) estão marcados com `eslint-disable-next-line @next/next/no-img-element` e a justificativa. Migrar para `next/image` exigiria configurar `images.remotePatterns` e definir dimensões para capas de proporção variável; decisão de desempenho em aberto.

**Tokens órfãos.** `PAGE_VARIANTS` e `PAGE_TRANSITION` em `motion.ts` não são mais usados.

**Arquivos acima do limite.** Nenhum arquivo passa dos limites do `CLAUDE.md` (verificados por `npm run check:size`, com `scripts/file-size-baseline.json` vazio): qualquer arquivo novo acima do limite quebra o `check`. Arquivos grandes sem limite definido no `CLAUDE.md`: `ContentTree.tsx` 495, `TopicTour.tsx` 480, `TopicQuizSection.tsx` 468, `TabelasCard.tsx` 390.