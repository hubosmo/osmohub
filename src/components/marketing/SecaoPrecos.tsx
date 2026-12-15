import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA, nomeDoNivel } from "@/lib/brand";
import { getCotacaoDoReal } from "@/lib/cotacao";
import { getConteudoPublico } from "@/lib/db/portada";
import { MontePlano, type MateriaDoPlano } from "./MontePlano";
import { estaPronta } from "./montar-materias";

// Preços, direto sobre o fundo: o aluno monta o plano escolhendo as matérias pelas capas. As matérias e as unidades
// vêm do banco (matéria nova entra sozinha); a anunciada na marca que ainda não está publicada, ou a que não tem
// nenhuma unidade publicada, aparece como «próximamente»
export async function SecaoPrecos() {
  const { precos, disciplinas } = MARCA.portada;
  if (!precos) return null;

  const [cursos, cotacao] = await Promise.all([getConteudoPublico(), getCotacaoDoReal()]);
  // O que está «próximamente» não vai para o carrinho no site publicado; no computador de quem desenvolve vai, para
  // dar para ver o efeito com mais de uma carta
  const testando = process.env.NODE_ENV === "development";
  const materias: MateriaDoPlano[] = cursos.map((curso) => {
    const publicada = curso.disciplinas.some(estaPronta);
    return {
      nome: curso.nome,
      detalle: publicada ? `${curso.disciplinas.length} ${nomeDoNivel("disciplina", { quantidade: curso.disciplinas.length })}` : "próximamente",
      disponivel: publicada || testando,
      capa_url: curso.capa_url,
      capa_url_light: curso.capa_url_light,
    };
  });
  for (const nome of disciplinas?.nomes ?? []) {
    if (!materias.some((materia) => materia.nome === nome)) materias.push({ nome, detalle: "próximamente", disponivel: testando, capa_url: null, capa_url_light: null });
  }
  if (materias.length === 0) return null;
  // As que já têm o que estudar vêm primeiro (a ordem do admin vale dentro de cada grupo)
  const comUnidade = (materia: MateriaDoPlano) => Number(materia.detalle !== "próximamente");
  materias.sort((a, b) => comUnidade(b) - comUnidade(a));

  return (
    <RevelarAoRolar id="precios" className="mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-8 lg:px-8" aria-label={precos.titulo}>
      <MontePlano
        precos={precos}
        materias={materias}
        cotacao={cotacao}
        titulo={MARCA.recursos.tituloCapa ? (
          <TituloCapa como="h2" nome={precos.titulo} className="text-4xl" />
        ) : (
          <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{precos.titulo}</h2>
        )}
      />
    </RevelarAoRolar>
  );
}
