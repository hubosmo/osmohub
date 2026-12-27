import { getConteudoPublico } from "@/lib/db/portada";
import { estaPronta } from "@/components/marketing/montar-materias";

// As matérias de um pedido, conferidas no servidor: só se vende matéria publicada e com alguma unidade pronta, como no
// carrinho. Devolve o erro para mostrar ao aluno quando algo não confere
export async function cursosDoPedido(slugs: unknown): Promise<{ cursos: { slug: string; nome: string }[] } | { erro: string }> {
  if (!Array.isArray(slugs) || slugs.length === 0 || slugs.some((s) => typeof s !== "string")) return { erro: "Elige al menos una materia." };
  const pedidas = new Set(slugs as string[]);
  const cursos = (await getConteudoPublico()).filter((c) => pedidas.has(c.slug) && c.disciplinas.some(estaPronta));
  if (cursos.length !== pedidas.size) return { erro: "Una de las materias todavía no está disponible." };
  return { cursos: cursos.map((c) => ({ slug: c.slug, nome: c.nome })) };
}
