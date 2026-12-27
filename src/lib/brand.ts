// Marca da plataforma: o mesmo código publica a Osmo e a Oxígeno (ADR 0019).
// A marca vem de NEXT_PUBLIC_BRAND (validada em lib/env.ts). É lida direto de process.env porque este arquivo
// também roda no navegador, onde lib/env.ts não pode ser importado (valida variáveis que só existem no servidor);
// o Next embute o valor no build.
//
// Regra: tudo o que muda de uma marca para a outra (nome, textos, imagens, nomes dos níveis, recursos ligados)
// fica aqui. Componentes leem MARCA em vez de escrever "Osmo" no código. Cores da interface ficam em globals.css
// (`:root[data-brand="..."]`); as daqui são só para metadados e imagens geradas, onde variável CSS não funciona.

export type MarcaId = "osmo" | "oxigeno";

interface NomeDoNivel {
  singular: string;
  plural: string;
  // Gênero em espanhol: "Nuevo curso", "Nueva UP"
  feminino: boolean;
}

export type Plazo = "mensual" | "semestral" | "anual";
export type PreciosPorPlazo = Record<Plazo, number>;

// Preços da página inicial, em pesos argentinos (docs/decisions/0029): uma matéria, duas, ou todas (três ou mais;
// null enquanto não houver preço decidido)
export interface PrecosDaPortada {
  titulo: string;
  una: PreciosPorPlazo;
  dos: PreciosPorPlazo;
  todas: PreciosPorPlazo | null;
  incluye: string;
}

// Um passo de «como se estuda» na página inicial. `captura` é a imagem da tela, em public/ (null = lugar reservado)
export interface PassoDoMetodo {
  id: "video" | "articulo" | "atlas" | "cuestionario";
  acao: string;
  texto: string;
  captura: string | null;
  // O que abre ao tocar no desenho (só no mapa). Sem exemplo, o desenho não é clicável
  exemplo?: ExemploDoPasso;
}

// Cada exemplo é de uma matéria e de um tema da unidade; `cor` é a cor da matéria, lida do banco (SecaoMetodo)
export type ExemploDoPasso = { materia: string; tema: string; cor?: string } & (
  | { tipo: "video"; src: string }
  | { tipo: "articulo" }
  | { tipo: "atlas"; imagem: string; largura: number; altura: number; pontos: { x: number; y: number; nome: string; funcao: string }[] }
  | { tipo: "cuestionario"; pregunta: string; opciones: string[]; correcta: number; explicacion: string }
);

// Uma pergunta frequente da página inicial, com a resposta. `itens` (lista) e `fecho` (frase final) são opcionais,
// para respostas que enumeram coisas
export interface PerguntaDaPortada {
  pergunta: string;
  resposta: string;
  itens?: string[];
  fecho?: string;
}

// Recurso da plataforma desenhado como elétron na página inicial. `camada` 1 = órbita de dentro, 2 = de fora
export interface RecursoDoAtomo {
  id: "video" | "articulo" | "atlas" | "cuestionario" | "practica" | "plan" | "cuaderno" | "celular";
  nivel: 1 | 2; // camada do átomo: como no oxigênio, 2 elétrons na de dentro e 6 na de fora
  rotulo: string; // o que cabe dentro da bolha
  nome: string;
  texto: string;
}

export interface Marca {
  id: MarcaId;
  nome: string;
  slogan: string;
  descricao: string;
  // Metadados (barra do navegador, manifest, ícones gerados)
  corPrincipal: string;
  corFundo: string;
  favicon: { url: string; type: string }[];
  // Tela de abertura: quanto tempo fica antes de começar a sumir (ms); acompanha a animação do logo
  aberturaMs: number;
  // Fundo exclusivo das páginas /dashboard e /cursos por tema e viewport (null = usa apenas --bg-base)
  dashboard: {
    fundoEscuro: string | null;
    fundoEscuroMobile: string | null;
    fundoClaro: string | null;
    fundoClaroMobile: string | null;
  };
  // Tela de login: fundos por tema (null = só a cor de fundo do tema)
  login: {
    fundoEscuro: string;
    fundoEscuroMobile: string;
    fundoClaro: string | null;
    fundoClaroMobile: string | null;
    rodape: string;
    // Decoração do fundo: arcos orbitais nos cantos (Osmo) ou ondas no canto e linha com o átomo de oxigênio (Oxígeno)
    decoracao: "orbital" | "oxigeno";
    // Véu translúcido com desfoque: só atrás do formulário (metade direita) ou na tela inteira
    veuTelaInteira: boolean;
  };
  // Nomes dos níveis do conteúdo, na ordem: curso → disciplina → área → tópico (nomes das tabelas).
  // Usar nomeDoNivel() / novoNivel() em vez de escrever "curso", "materia" etc. nos textos.
  // Exceção: na área do aluno o tópico é sempre "tema" nas duas marcas, então esses textos ficam fixos.
  niveis: {
    curso: NomeDoNivel;
    disciplina: NomeDoNivel;
    area: NomeDoNivel;
    topico: NomeDoNivel;
  };
  // Níveis do aluno em cada curso, do primeiro ao último (lib/niveis-aluno.ts)
  nomesDeNivel: [string, string, string, string, string];
  // Página inicial pública (components/marketing). `titulo` são as duas linhas da chamada, a segunda em destaque;
  // `atomo` são os recursos mostrados como elétrons ao lado (vazio = sem átomo); `aviso` vai no rodapé
  portada: {
    // Para quem é, escrito sob a chamada: as disciplinas grifadas e o ano (null = sem essa linha
    // nem a seção de conteúdo, que lê as matérias e unidades do banco)
    disciplinas: { nomes: string[]; ano: string } | null;
    titulo: [string, string];
    texto: string;
    atomo: RecursoDoAtomo[];
    aviso: string | null;
    // Seção «como se estuda» (null = sem a seção). `estilo`: "mapa" (caminho com mini desenhos e volta ao começo) ou
    // "celular" (lista ao lado de um celular com as capturas da plataforma, guardado para voltar: PassosDoMetodo)
    // `sigla` (abreviação da disciplina) e `unidad` dizem de onde saem os exemplos do popup
    metodo: { titulo: string; estilo: "mapa" | "celular"; sigla: string; unidad: string; volta: string; passos: PassoDoMetodo[] } | null;
    // Seção de preços (null = sem a seção)
    precos: PrecosDaPortada | null;
    // Perguntas frequentes, depois dos preços (null = sem a seção)
    perguntas: { titulo: string; itens: PerguntaDaPortada[] } | null;
    // Chamada final, depois das perguntas (null = sem a seção). `titulo` são as duas linhas, a segunda em destaque.
    // `contato`: Instagram (só o usuário, sem @), WhatsApp (só dígitos, com código do país) e e-mail; null = sem o botão
    chamadaFinal: {
      titulo: [string, string];
      texto: string;
      contato: { instagram: string | null; whatsapp: string | null; email: string | null };
    } | null;
    // Easter egg: popup aberto ao clicar no núcleo do átomo (null = núcleo só decorativo)
    segredo: {
      titulo: string;
      elemento: { numero: number; simbolo: string; nome: string; massa: string };
      frase: string;
      intro: string;
      beneficios: { icone: "video" | "cuestionario" | "plan"; nome: string; texto: string }[];
      fecho: string;
      aviso: string;
    } | null;
  };
  recursos: {
    // A cor de destaque de toda a interface muda para a cor do curso aberto (na Oxígeno, cada disciplina tem a sua)
    corPorCurso: boolean;
    // A descrição da disciplina (UP) é a "situación problema" da UNR: texto formatado no admin e cartão em
    // destaque na página da UP
    situacaoProblema: boolean;
    // Nome da disciplina escrito como nas capas da marca (components/student/TituloCapa)
    tituloCapa: boolean;
    // Conteúdo liberado por disciplina, com a tela «Accesos» no admin (ADR 0049)
    controleDeAcesso: boolean;
    // Remetente dos e-mails que o app envia pelo Resend (ADR 0049). Nulo: a marca não envia
    remetenteEmail: string | null;
    // Capa das pastas de «Mi plan» (escuro e claro). Nulo: a capa é desenhada em código (CapaPastaGerada), sem imagem
    capaMiPlan: { escuro: string; claro: string } | null;
  };
}

const MARCAS: Record<MarcaId, Marca> = {
  osmo: {
    id: "osmo",
    nome: "Osmo",
    slogan: "Ciencias que Conectan",
    descricao: "Plataforma educativa de ciencias con videos, artículos interactivos y simulaciones.",
    corPrincipal: "#00A6FF",
    corFundo: "#0F1117",
    favicon: [
      { url: "/icons/favicon.ico", type: "image/x-icon" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
    ],
    aberturaMs: 1500,
    dashboard: {
      fundoEscuro: null,
      fundoEscuroMobile: null,
      fundoClaro: null,
      fundoClaroMobile: null,
    },
    login: {
      fundoEscuro: "/login-escuro.webp",
      fundoEscuroMobile: "/login-escuro-mobile.webp",
      fundoClaro: "/login-claro.webp",
      fundoClaroMobile: "/login-claro-mobile.webp",
      rodape: "Aprender · Explorar · Evolucionar",
      decoracao: "orbital",
      veuTelaInteira: false,
    },
    // Os termos que a Osmo já usava na interface
    niveis: {
      curso: { singular: "Curso", plural: "Cursos", feminino: false },
      disciplina: { singular: "Materia", plural: "Materias", feminino: true },
      area: { singular: "Unidad", plural: "Unidades", feminino: true },
      topico: { singular: "Tópico", plural: "Tópicos", feminino: false },
    },
    nomesDeNivel: ["Explorador", "Descubridor", "Investigador", "Científico", "Integrador"],
    portada: {
      disciplinas: null,
      titulo: ["Ciencias", "que conectan"],
      texto: "Videos, artículos interactivos y simulaciones para estudiar ciencias de la salud.",
      atomo: [],
      aviso: null,
      metodo: null,
      precos: null,
      perguntas: null,
      chamadaFinal: null,
      segredo: null,
    },
    recursos: {
      corPorCurso: false,
      situacaoProblema: false,
      tituloCapa: false,
      controleDeAcesso: false,
      remetenteEmail: null,
      capaMiPlan: { escuro: "/capa-mi-plan-escuro.webp", claro: "/capa-mi-plan-claro.webp" },
    },
  },
  oxigeno: {
    id: "oxigeno",
    nome: "Oxígeno",
    slogan: "Preparación inteligente para Medicina UNR",
    descricao: "Plataforma de estudio para Medicina UNR con videos, artículos, atlas y cuestionarios.",
    corPrincipal: "#C31036",
    corFundo: "#0A0E18",
    favicon: [{ url: "/oxigeno/icon.svg", type: "image/svg+xml" }],
    // Máquina de escrever + "o" + "2" (~1,8 s) e a linha do átomo, que termina em ~3,1 s
    aberturaMs: 3100,
    dashboard: {
      fundoEscuro: "/oxigeno/sistema-pc.webp",
      fundoEscuroMobile: "/oxigeno/sistema-mobile.webp",
      fundoClaro: "/oxigeno/sistema-claro-pc.webp",
      fundoClaroMobile: "/oxigeno/sistema-claro-mobile.webp",
    },
    login: {
      fundoEscuro: "/oxigeno/login-pc-escuro.webp",
      fundoEscuroMobile: "/oxigeno/login-mobile-escuro.webp",
      fundoClaro: "/oxigeno/login-pc-claro.webp",
      fundoClaroMobile: "/oxigeno/login-mobile-claro.webp",
      rodape: "Estudiar · Comprender · Aprobar",
      decoracao: "oxigeno",
      veuTelaInteira: true,
    },
    // Estrutura da Medicina UNR: Disciplina → UP (Unidad Problema) → Área → Tema
    niveis: {
      curso: { singular: "Disciplina", plural: "Disciplinas", feminino: true },
      disciplina: { singular: "UP", plural: "UPs", feminino: true },
      area: { singular: "Área", plural: "Áreas", feminino: true },
      topico: { singular: "Tema", plural: "Temas", feminino: false },
    },
    nomesDeNivel: ["Explorador", "Descubridor", "Anatomista", "Científico", "Integrador"],
    portada: {
      disciplinas: { nomes: ["Crecimiento y Desarrollo", "Nutrición"], ano: "1er año" },
      titulo: ["Medicina UNR,", "UP por UP"],
      texto: "Deja de juntar apuntes sueltos. Cada situación problema explicada, ordenada y lista para practicar.",
      // Oito bolhas (os elétrons do oxigênio): 2 no nível de dentro, os principais, e 6 no de fora (components/marketing/AtomoDeRecursos)
      atomo: [
        { id: "video", nivel: 1, rotulo: "Videos", nome: "Videos explicativos", texto: "Cada tema explicado en video, de forma didáctica, para que lo entiendas con más facilidad." },
        { id: "cuestionario", nivel: 1, rotulo: "Cuestionarios", nome: "Cuestionarios", texto: "Pregunta por pregunta, con explicación cuando te equivocas y tu mejor nota guardada." },
        { id: "cuaderno", nivel: 2, rotulo: "Cuaderno", nome: "Cuaderno del alumno", texto: "Contenido actualizado de acuerdo con el Cuaderno del Alumno de la UNR, UP por UP." },
        { id: "articulo", nivel: 2, rotulo: "Artículos", nome: "Artículos y resúmenes", texto: "El texto de cada tema, ordenado y claro, con tablas de repaso y resúmenes en PDF para descargar." },
        { id: "atlas", nivel: 2, rotulo: "Atlas", nome: "Atlas e imágenes 3D", texto: "Imágenes de cada estructura y modelos 3D que puedes girar y explorar, para aprender a reconocerla." },
        { id: "practica", nivel: 2, rotulo: "Práctica", nome: "Arma tu práctica", texto: "Elige materias, cantidad de preguntas y tiempo, y practica a tu medida." },
        { id: "plan", nivel: 2, rotulo: "Mi plan", nome: "Mi plan", texto: "Guarda temas en carpetas y sigue tu avance en cada UP." },
        { id: "celular", nivel: 2, rotulo: "Celular", nome: "En tu celular", texto: "Estudia desde el celular o la computadora, donde estés, con tu avance guardado." },
      ],
      aviso: "Curso independiente de preparación. No es un sitio oficial de la Universidad Nacional de Rosario.",
      precos: {
        titulo: "elegí tu plan",
        una: { mensual: 25000, semestral: 119000, anual: 199000 },
        dos: { mensual: 40000, semestral: 189000, anual: 319000 },
        todas: null,
        incluye: "Incluye videos, artículos, atlas y cuestionarios.",
      },
      metodo: {
        titulo: "así se estudia",
        estilo: "mapa",
        sigla: "CyD",
        unidad: "UP 01",
        volta: "y repetís con el próximo tema",
        passos: [
          { id: "video", acao: "Mirá el video", texto: "Cada tema explicado de forma simple, para entenderlo antes de memorizar.", captura: null,
            exemplo: { materia: "Anatomía Normal", tema: "Introducción a los vasos sanguíneos", tipo: "video", src: "/oxigeno/site/video-exemplo.mp4" } },
          { id: "articulo", acao: "Leé el artículo", texto: "El texto ordenado, con las tablas para repasar.", captura: null,
            // O texto e o glossário ficam em lib/exemplo-artigo.ts
            exemplo: { materia: "Biología", tema: "Clasificación de los Seres Vivos", tipo: "articulo" } },
          // Conteúdo provisório do exemplo de atlas: conferir com o material do curso antes de divulgar
          { id: "atlas", acao: "Explorá el atlas", texto: "Las imágenes de cada estructura para reconocerlas.", captura: null,
            exemplo: {
              materia: "Biología", tema: "Célula eucariota", tipo: "atlas",
              imagem: "/oxigeno/site/atlas-celula.webp", largura: 673, altura: 612,
              // x e y em pixels da imagem
              pontos: [
                { x: 27, y: 317, nome: "Membrana plasmática", funcao: "delimita la célula y controla qué entra y qué sale." },
                { x: 189, y: 372, nome: "Citoplasma", funcao: "el medio donde se encuentran las organelas." },
                { x: 364, y: 236, nome: "Núcleo", funcao: "guarda el ADN y dirige las actividades de la célula." },
                { x: 418, y: 163, nome: "Nucléolo", funcao: "zona del núcleo donde se forman las subunidades de los ribosomas." },
                { x: 317, y: 126, nome: "Retículo endoplasmático rugoso", funcao: "con ribosomas en su superficie, participa en la síntesis de proteínas." },
                { x: 78, y: 375, nome: "Ribosomas", funcao: "fabrican las proteínas." },
                { x: 257, y: 284, nome: "Mitocondria", funcao: "produce la mayor parte del ATP, la energía de la célula." },
                { x: 459, y: 440, nome: "Aparato de Golgi", funcao: "modifica, clasifica y distribuye proteínas y lípidos." },
                { x: 150, y: 279, nome: "Vesículas", funcao: "pequeñas bolsas que transportan sustancias dentro de la célula." },
              ],
            } },
          { id: "cuestionario", acao: "Ponete a prueba", texto: "Preguntas con explicación cuando te equivocás y tu mejor nota guardada.", captura: null,
            exemplo: {
              // Pergunta do questionário de «Términos Anatómicos» da plataforma
              materia: "Anatomía Normal", tema: "Términos anatómicos", tipo: "cuestionario",
              pregunta: "¿Cuál es la relación entre el muslo y el pie?",
              opciones: ["El muslo es distal al pie", "El pie es proximal al muslo", "El muslo es proximal al pie", "El pie es craneal al muslo"],
              correcta: 2,
              explicacion: "Proximal indica mayor cercanía al tronco.",
            } },
        ],
      },
      // Rascunho: pagamento, prazo e baixa dependem de decisões ainda abertas (docs/site-publico.md)
      perguntas: {
        titulo: "preguntas frecuentes",
        itens: [
          { pergunta: "¿Cómo pago?", resposta: "Elegís tu plan, mensual o anual, y pagás con Mercado Pago. Si estás en Brasil, podés pagar con Pix, en reales al valor del día." },
          { pergunta: "¿Por cuánto tiempo tengo acceso?", resposta: "El plan mensual vale mientras tu suscripción esté activa, y el anual por 12 meses. Es por disciplina: pagás solo por lo que vas a cursar." },
          { pergunta: "¿Puedo cancelar mi suscripción?", resposta: "Sí, cuando quieras. En el plan mensual, al cancelar podés seguir estudiando hasta terminar el mes que ya pagaste. Al mes siguiente no se te cobra más y el acceso se termina." },
          { pergunta: "¿Puedo probar antes de pagar?", resposta: "Sí. Creá tu cuenta con «Probá gratis» y conocé la plataforma antes de elegir tu plan." },
          {
            pergunta: "¿Funciona en el celular?",
            resposta: "Sí. Estudiás desde el celular o la computadora, donde estés, y tu avance queda guardado en tu cuenta. Además, usamos tecnología PWA: podés instalarla como una app en tu pantalla de inicio, sin pasar por la tienda de aplicaciones.",
            itens: [
              "Android (Chrome): tocá el menú ⋮ y elegí «Instalar aplicación» o «Agregar a la pantalla principal».",
              "iPhone (Safari): tocá el botón Compartir y elegí «Agregar a pantalla de inicio».",
            ],
            fecho: "Se abre a pantalla completa, como cualquier app.",
          },
          {
            pergunta: "¿Qué ofrece la plataforma?",
            resposta: "Cada disciplina está organizada por UP, y cada UP aborda sus materias, tema por tema. Según el tema, vas a encontrar:",
            itens: [
              "Artículo con el texto ordenado",
              "Videos explicativos",
              "Atlas de imágenes y atlas 3D",
              "Tablas de repaso",
              "Cuestionarios para practicar",
              "Resúmenes en PDF para descargar",
            ],
            fecho: "No todos los temas tienen todo: cada uno trae lo que le corresponde.",
          },
          { pergunta: "¿De dónde sale el contenido?", resposta: "El curso está organizado a partir del material que brinda la propia facultad, UP por UP, y lo actualizamos constantemente para ofrecerte el mejor contenido de estudio." },
        ],
      },
      chamadaFinal: {
        titulo: ["impulsá tu carrera", "con Oxígeno"],
        texto: "Creá tu cuenta gratis y empezá a estudiar UP por UP.",
        // O e-mail também é o contato das páginas /terminos e /privacidad (ADR 0043)
        contato: { instagram: "oxigeno.avi", whatsapp: "5493417820018", email: "oxigenocurso@gmail.com" },
      },
      segredo: {
        titulo: "por qué Oxígeno",
        elemento: { numero: 8, simbolo: "O", nome: "Oxígeno", massa: "15,999" },
        frase: "Sin aire no se sigue. En la carrera tampoco.",
        intro: "Oxígeno es un curso online para 1er año de Medicina UNR.",
        beneficios: [
          { icone: "video", nome: "Entendé", texto: "Videos que explican cada tema de forma simple." },
          { icone: "cuestionario", nome: "Practicá", texto: "Cuestionarios que te explican en qué te equivocaste." },
          { icone: "plan", nome: "Organizate", texto: "Todo UP por UP, según tu Cuaderno del Alumno." },
        ],
        fecho: "Dejá de juntar apuntes sueltos.",
        aviso: "Curso independiente. No es un sitio oficial de la UNR.",
      },
    },
    recursos: { corPorCurso: true, situacaoProblema: true, tituloCapa: true, controleDeAcesso: true, remetenteEmail: "Oxígeno <no-reply@oxigenocurso.com>", capaMiPlan: null },
  },
};

export const MARCA_ID: MarcaId = process.env.NEXT_PUBLIC_BRAND === "oxigeno" ? "oxigeno" : "osmo";

export const MARCA: Marca = MARCAS[MARCA_ID];

// Cor vinda do banco (cor_destaque) só entra em CSS se for um hex válido
export function corValida(cor: string | null | undefined): string | null {
  return cor && /^#[0-9a-fA-F]{6}$/.test(cor) ? cor : null;
}

export type Nivel = keyof Marca["niveis"];

// Nome do nível na marca ativa. `minusculo` é para o meio da frase e preserva siglas ("UP", "UPs").
// `quantidade` escolhe singular (1) ou plural; sem ela, `plural` decide.
export function nomeDoNivel(
  nivel: Nivel,
  { plural = false, quantidade, minusculo = false }: { plural?: boolean; quantidade?: number; minusculo?: boolean } = {},
): string {
  const n = MARCA.niveis[nivel];
  const usarPlural = quantidade !== undefined ? quantidade !== 1 : plural;
  const nome = usarPlural ? n.plural : n.singular;
  // Sigla = começa com duas maiúsculas ("UP", "UPs"): fica como está
  const sigla = /^[A-ZÁÉÍÓÚÑ]{2}/.test(nome);
  return minusculo && !sigla ? nome.toLowerCase() : nome;
}

// "Nuevo curso", "Nueva UP", "Nuevo tema"
export function novoNivel(nivel: Nivel): string {
  return `${MARCA.niveis[nivel].feminino ? "Nueva" : "Nuevo"} ${nomeDoNivel(nivel, { minusculo: true })}`;
}
