import { DocumentoPdf } from "@/components/pdf/DocumentoPdf";
import { FUNDO_DO_CURSO, type AlunoPdf, type DadosPdfTema, type OpcoesPdf } from "./tipos";

export type EtapaDoPdf = "fundos" | "indice" | "documento";

// Tira de cada tema o que o aluno não quis incluir
function aplicarOpcoes(temas: DadosPdfTema[], o: OpcoesPdf): DadosPdfTema[] {
  return temas.map((t) => ({
    ...t,
    objetivo: o.objetivo ? t.objetivo : null,
    artigo: o.artigo ? t.artigo : null,
    tabelas: o.tabelas ? t.tabelas : [],
    termos: o.glossario && o.artigo ? t.termos : [],
  }));
}

// Monta o PDF no navegador. As bibliotecas, as fontes e as imagens só são carregadas aqui, quando o aluno pede.
// Com mais de um tema o sumário leva a página de cada um: a primeira montagem (sem fundos, que não mudam a
// paginação) só descobre em que página cai cada título; a segunda, a final, já escreve os números.
export async function montarPdf(
  temasCompletos: DadosPdfTema[],
  opcoes: OpcoesPdf,
  aluno: AlunoPdf,
  aoMudarEtapa: (etapa: EtapaDoPdf) => void,
): Promise<Blob> {
  const [{ pdf }, { registrarFontes }, { prepararFundo, prepararCapaEscura }, { MARCA }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./estilo"),
    import("./imagem"),
    import("@/lib/brand"),
  ]);
  registrarFontes();
  const temas = aplicarOpcoes(temasCompletos, opcoes);

  // Um fundo por área (o da área, depois o do curso e, por fim, o da marca); áreas com as mesmas imagens repetem o resultado
  aoMudarEtapa("fundos");
  const fundos: Record<string, string | null> = {};
  const jaPreparados = new Map<string, string | null>();
  const daMarcaClaro = [MARCA.dashboard.fundoClaroMobile, MARCA.dashboard.fundoClaro].filter((u): u is string => !!u);
  const preparar = async (urls: string[]) => {
    const chave = urls.join("|");
    if (!jaPreparados.has(chave)) jaPreparados.set(chave, await prepararFundo(urls, 0.28));
    return jaPreparados.get(chave) ?? null;
  };
  for (const t of temas) {
    if (t.areaId in fundos) continue;
    fundos[t.areaId] = await preparar([...t.fundosClaros, ...daMarcaClaro]);
  }
  // Páginas neutras (sumário e glosario): o fundo claro do curso, não o de uma matéria
  fundos[FUNDO_DO_CURSO] = await preparar([...temas[0].fundosClarosCurso, ...daMarcaClaro]);

  // Portada: fundo escuro da matéria (se for uma só) ou do curso, e na falta deles o da marca
  const escuros = new Set(temas.map((t) => t.areaId)).size === 1 ? temas[0].fundosCapaArea : temas[0].fundosCapaCurso;
  const daMarca = [MARCA.dashboard.fundoEscuroMobile, MARCA.dashboard.fundoEscuro].filter((u): u is string => !!u);
  const fundoCapa = await prepararCapaEscura([...escuros, ...daMarca]);
  const ano = new Date().getFullYear();

  let paginas: Record<string, number> | undefined;
  if (temas.length > 1) {
    aoMudarEtapa("indice");
    const registro = new Map<string, number>();
    await pdf(<DocumentoPdf temas={temas} fundos={{}} fundoCapa={fundoCapa} ano={ano} aluno={aluno} registro={registro} />).toBlob();
    paginas = Object.fromEntries(registro);
  }

  aoMudarEtapa("documento");
  return pdf(<DocumentoPdf temas={temas} fundos={fundos} fundoCapa={fundoCapa} ano={ano} aluno={aluno} paginas={paginas} />).toBlob();
}
