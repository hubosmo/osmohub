import type { DadosPdfTema } from "./tipos";

export type Portada = {
  // Título grande no centro, no estilo das capas (duas formas): a matéria, ou o curso quando são várias matérias
  titulo: string;
  // Cor da forma de baixo do título (null = a da marca)
  cor: string | null;
  // Lista à esquerda: a UP e, embaixo, o que o PDF traz (nº de temas ou as matérias com seus temas)
  grupos: { titulo: string; linhas: string[] }[];
  // Nome escrito embaixo do "o₂" do logo (a matéria, quando é uma só)
  nivelDoLogo: string | null;
  // Linha pequena embaixo do título (a descrição do curso, quando são várias matérias)
  subtitulo: string | null;
};

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

// O que a portada mostra depende do que foi escolhido: temas de uma só matéria ou de várias
export function portadaDe(temas: DadosPdfTema[]): Portada {
  const primeiro = temas[0];
  const areas = new Set(temas.map((t) => t.areaId));

  if (areas.size === 1) {
    // Uma matéria: o nome dela, a UP e a quantidade de temas (ou o próprio tema, se for só um)
    return {
      titulo: primeiro.area,
      cor: primeiro.corDestaque,
      nivelDoLogo: primeiro.area,
      subtitulo: null,
      grupos: [{ titulo: primeiro.disciplina, linhas: [temas.length === 1 ? primeiro.titulo : plural(temas.length, "tema", "temas")] }],
    };
  }

  // Várias matérias: o curso no centro e, por UP, cada matéria com a quantidade de temas
  const grupos: Portada["grupos"] = [];
  for (const t of temas) {
    let g = grupos.find((x) => x.titulo === t.disciplina);
    if (!g) grupos.push((g = { titulo: t.disciplina, linhas: [] }));
    const nome = t.area;
    const i = g.linhas.findIndex((l) => l.startsWith(`${nome}\u0000`));
    const n = i >= 0 ? Number(g.linhas[i].split("\u0000")[1]) + 1 : 1;
    if (i >= 0) g.linhas[i] = `${nome}\u0000${n}`;
    else g.linhas.push(`${nome}\u0000${n}`);
  }
  for (const g of grupos) g.linhas = g.linhas.map((l) => { const [nome, n] = l.split("\u0000"); return `${nome} (${plural(Number(n), "tema", "temas")})`; });

  const mesmoCurso = temas.every((t) => t.curso === primeiro.curso);
  return { titulo: mesmoCurso ? primeiro.curso : "Material de estudio", cor: null, nivelDoLogo: null, subtitulo: mesmoCurso ? primeiro.cursoDescricao : null, grupos };
}

const paraArquivo = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Nome do arquivo baixado, completo para o aluno não confundir os PDFs que guarda:
// - um tema: curso, UP, matéria e tema; uma matéria: curso, UP e matéria; várias matérias: curso e UP(s)
export function nomeDoArquivo(temas: DadosPdfTema[]): string {
  const primeiro = temas[0];
  const mesmoCurso = temas.every((t) => t.curso === primeiro.curso);
  const ups = [...new Set(temas.map((t) => t.disciplina))];
  const areas = new Set(temas.map((t) => t.areaId));

  const partes: string[] = [mesmoCurso ? primeiro.curso : "Material de estudio"];
  if (mesmoCurso) {
    partes.push(ups.length <= 3 ? ups.join(" ") : "varias UP");
    if (areas.size === 1) {
      partes.push(primeiro.area);
      if (temas.length === 1) partes.push(primeiro.titulo);
    }
  }

  // Corta no último hífen inteiro para nunca passar de ~120 caracteres
  let base = paraArquivo(partes.join(" "));
  if (base.length > 120) base = base.slice(0, 120).replace(/-[^-]*$/, "");
  return `${base || "material"}.pdf`;
}
