import { provedorDoVideo } from "@/lib/video/provedor";
import { nomeDoNivel } from "@/lib/brand";
import type { CursoPublico, UnidadePublica } from "@/lib/db/portada";

export type UnidadeDaPortada = {
  id: string;
  nome: string;
  publicado: boolean;
  situacao: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  capa_vertical_url: string | null;
  capa_vertical_url_light: string | null;
  areas: { id: string; nome: string; cor: string | null; temas: number }[];
  conteudo: { videos: number; artigos: number; questionarios: number };
};

export type MateriaDaPortada = { nome: string; cor: string | null; unidades: UnidadeDaPortada[] };

function contarConteudo(areas: UnidadePublica["areas"]): UnidadeDaPortada["conteudo"] {
  const temas = areas.flatMap((area) => area.topicos);
  return {
    // Só vale vídeo com link de um provedor que o player reconhece: o registro do vídeo existe em todo tema, mesmo sem link
    videos: temas.filter((t) => t.video_ativo && provedorDoVideo(t.video?.youtube_url) !== null).length,
    artigos: temas.filter((t) => t.artigo_ativo && t.artigo).length,
    // O mesmo questionário pode estar em mais de um tema
    questionarios: new Set(temas.flatMap((t) => t.quizzes.map((q) => q.quiz_id))).size,
  };
}

// Pronta para estudar: publicada e com pelo menos um tema publicado. Uma UP publicada mas ainda vazia aparece na
// página como «próximamente», para não anunciar o que não há
export const estaPronta = (u: UnidadePublica) => u.publicado && u.areas.some((area) => area.topicos.length > 0);

function montarUnidade(u: UnidadePublica): UnidadeDaPortada {
  const { id, nome, capa_url, capa_url_light, capa_vertical_url, capa_vertical_url_light } = u;
  const publicado = estaPronta(u);
  const areas = publicado ? u.areas : [];
  return {
    id, nome, publicado, capa_url, capa_url_light, capa_vertical_url, capa_vertical_url_light,
    situacao: publicado ? u.descricao : null,
    areas: areas.map((area) => ({ id: area.id, nome: area.nome, cor: area.cor_destaque, temas: area.topicos.length })),
    conteudo: contarConteudo(areas),
  };
}

// Quantas unidades cada matéria mostra é o que está cadastrado no banco: mudou a organização lá, a página acompanha.
// Roda no servidor: o que ainda não foi publicado não leva situação problema nem áreas para o navegador
export function montarMaterias(cursos: CursoPublico[]): MateriaDaPortada[] {
  return cursos
    .map((curso) => ({ nome: curso.nome, cor: curso.cor_destaque, unidades: curso.disciplinas.map(montarUnidade) }))
    // As que já têm unidades vêm primeiro (é a primeira que abre escolhida); a ordem do admin vale em cada grupo
    .sort((a, b) => Number(b.unidades.length > 0) - Number(a.unidades.length > 0));
}

// As matérias que o carrinho oferece: as publicadas e as anunciadas pela marca. Sem unidade pronta, «próximamente»
export function materiasDoPlano(cursos: CursoPublico[], anunciadas: string[], liberarTodas = false) {
  const materias = cursos.map((curso) => {
    const publicada = curso.disciplinas.some(estaPronta);
    return {
      slug: curso.slug as string | undefined,
      nome: curso.nome,
      detalle: publicada ? `${curso.disciplinas.length} ${nomeDoNivel("disciplina", { quantidade: curso.disciplinas.length })}` : "próximamente",
      disponivel: publicada || liberarTodas,
      capa_url: curso.capa_url,
      capa_url_light: curso.capa_url_light,
    };
  });
  for (const nome of anunciadas) {
    if (!materias.some((materia) => materia.nome === nome)) materias.push({ slug: undefined, nome, detalle: "próximamente", disponivel: liberarTodas, capa_url: null, capa_url_light: null });
  }
  // As que já têm o que estudar vêm primeiro (a ordem do admin vale dentro de cada grupo)
  const comUnidade = (materia: { detalle: string }) => Number(materia.detalle !== "próximamente");
  return materias.sort((a, b) => comUnidade(b) - comUnidade(a));
}
