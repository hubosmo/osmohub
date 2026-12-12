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
  recursos: {
    // A cor de destaque de toda a interface muda para a cor do curso aberto (na Oxígeno, cada disciplina tem a sua)
    corPorCurso: boolean;
    // A descrição da disciplina (UP) é a "situación problema" da UNR: texto formatado no admin e cartão em
    // destaque na página da UP
    situacaoProblema: boolean;
    // Nome da disciplina escrito como nas capas da marca (components/student/TituloCapa)
    tituloCapa: boolean;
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
      fundoEscuro: "/login-escuro.png",
      fundoEscuroMobile: "/login-escuro-mobile.png",
      fundoClaro: "/login-claro.png",
      fundoClaroMobile: "/login-claro-mobile.png",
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
    recursos: { corPorCurso: false, situacaoProblema: false, tituloCapa: false },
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
    recursos: { corPorCurso: true, situacaoProblema: true, tituloCapa: true },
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
