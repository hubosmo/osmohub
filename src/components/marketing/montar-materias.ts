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
    videos: temas.filter((t) => t.video_ativo && t.video).length,
    artigos: temas.filter((t) => t.artigo_ativo && t.artigo).length,
    // O mesmo questionário pode estar em mais de um tema
    questionarios: new Set(temas.flatMap((t) => t.quizzes.map((q) => q.quiz_id))).size,
  };
}

function montarUnidade(u: UnidadePublica): UnidadeDaPortada {
  const { id, nome, publicado, capa_url, capa_url_light, capa_vertical_url, capa_vertical_url_light } = u;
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
    .filter((curso) => curso.disciplinas.length > 0)
    .map((curso) => ({ nome: curso.nome, cor: curso.cor_destaque, unidades: curso.disciplinas.map(montarUnidade) }));
}
