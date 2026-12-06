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
  // Nomes dos níveis do conteúdo, na ordem: curso → disciplina → área → tema
  niveis: {
    curso: NomeDoNivel;
    disciplina: NomeDoNivel;
    area: NomeDoNivel;
    topico: NomeDoNivel;
  };
  recursos: {
    // A cor de destaque de toda a interface muda para a cor do curso aberto (na Oxígeno, cada disciplina tem a sua)
    corPorCurso: boolean;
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
    login: {
      fundoEscuro: "/login-escuro.png",
      fundoEscuroMobile: "/login-escuro-mobile.png",
      fundoClaro: "/login-claro.png",
      fundoClaroMobile: "/login-claro-mobile.png",
      rodape: "Aprender · Explorar · Evolucionar",
      decoracao: "orbital",
      veuTelaInteira: false,
    },
    niveis: {
      curso: { singular: "Curso", plural: "Cursos" },
      disciplina: { singular: "Disciplina", plural: "Disciplinas" },
      area: { singular: "Área", plural: "Áreas" },
      topico: { singular: "Tema", plural: "Temas" },
    },
    recursos: { corPorCurso: false },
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
    login: {
      fundoEscuro: "/oxigeno/fondo-pc.webp",
      fundoEscuroMobile: "/oxigeno/fondo-mobile.webp",
      fundoClaro: "/oxigeno/fondo-claro-pc.webp",
      fundoClaroMobile: "/oxigeno/fondo-claro-mobile.webp",
      rodape: "Estudiar · Comprender · Aprobar",
      decoracao: "oxigeno",
      veuTelaInteira: true,
    },
    niveis: {
      curso: { singular: "Disciplina", plural: "Disciplinas" },
      disciplina: { singular: "UP", plural: "UPs" },
      area: { singular: "Área", plural: "Áreas" },
      topico: { singular: "Tema", plural: "Temas" },
    },
    recursos: { corPorCurso: true },
  },
};

export const MARCA_ID: MarcaId = process.env.NEXT_PUBLIC_BRAND === "oxigeno" ? "oxigeno" : "osmo";

export const MARCA: Marca = MARCAS[MARCA_ID];

// Cor vinda do banco (cor_destaque) só entra em CSS se for um hex válido
export function corValida(cor: string | null | undefined): string | null {
  return cor && /^#[0-9a-fA-F]{6}$/.test(cor) ? cor : null;
}
