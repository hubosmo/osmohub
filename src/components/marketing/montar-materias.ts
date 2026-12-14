import type { CursoPublico, UnidadePublica } from "@/lib/db/portada";
import { textoSemHtml } from "@/lib/utils";

export type MateriaDaPortada = { nome: string; cor: string | null; unidades: UnidadePublica[] };

// Quantas unidades cada matéria mostra é o que está cadastrado no banco: mudou a organização lá, a página acompanha.
// Roda no servidor: o que ainda não foi publicado não leva descrição nem áreas para o navegador
export function montarMaterias(cursos: CursoPublico[]): MateriaDaPortada[] {
  return cursos
    .filter((curso) => curso.disciplinas.length > 0)
    .map((curso) => ({
      nome: curso.nome,
      cor: curso.cor_destaque,
      unidades: curso.disciplinas.map((u) =>
        u.publicado
          ? { ...u, descricao: u.descricao ? textoSemHtml(u.descricao) : null }
          : { ...u, descricao: null, areas: [] },
      ),
    }));
}
