// Lê a resposta da IA (formato de docs/guia-conteudo.md) e separa cada parte. Funções puras.

export type TabelaLida = { titulo: string; tipo: "resumen" | "estudio"; cabecalhos: string[]; linhas: string[][] };
export type QuestaoLida = {
  enunciado: string;
  tipo: "MULTIPLA_ESCOLHA" | "VERDADEIRO_FALSO";
  termo: string | null;
  explicacao: string | null;
  opcoes: { texto: string; correta: boolean }[];
};
export type TermoLido = { termo: string; definicao: string };
export type ConteudoLido = {
  descricaoCurta: string | null;
  objetivo: string | null;
  videoTitulo: string | null;
  videoDescricao: string | null;
  videoLegenda: string | null;
  artigo: string | null;
  tabelas: TabelaLida[];
  quizDescricao: string | null;
  questoes: QuestaoLida[];
  termos: TermoLido[];
  // Problemas que o admin precisa ver antes de importar; o que tem problema fica de fora
  avisos: string[];
};

const semAcento = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export const semMarcas = (s: string): string => s.replace(/\*/g, "").trim();

// Divide pelos títulos de um nível ("## " ou "### "): nome sem acento e sem numeração → corpo
function blocos(texto: string, prefixo: string): { nome: string; titulo: string; corpo: string }[] {
  const partes = texto.split(new RegExp(`^${prefixo} +(.+)$`, "m"));
  const saida: { nome: string; titulo: string; corpo: string }[] = [];
  for (let i = 1; i < partes.length; i += 2) {
    const titulo = partes[i].replace(/^\d+\.\s*/, "").trim();
    saida.push({ nome: semAcento(titulo), titulo, corpo: (partes[i + 1] ?? "").trim() });
  }
  return saida;
}

const linhasDeTabela = (corpo: string): string[][] =>
  corpo.split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"))
    .map((l) => l.replace(/^\||\|$/g, "").split("|").map(semMarcas))
    .filter((c) => !c.every((x) => /^:?-{2,}:?$/.test(x) || x === ""));

function lerTabelas(corpo: string, avisos: string[]): TabelaLida[] {
  return blocos(corpo, "###").flatMap((b) => {
    const [cab, ...linhas] = linhasDeTabela(b.corpo);
    if (!cab || cab.length < 2 || linhas.length === 0) {
      avisos.push(`Tabla «${b.titulo}»: no tiene filas o columnas suficientes.`);
      return [];
    }
    const tipo = /^tipo:\s*estudio/im.test(b.corpo) ? "estudio" : "resumen";
    return [{ titulo: semMarcas(b.titulo), tipo, cabecalhos: cab.slice(2), linhas }];
  });
}

function lerQuestao(bloco: string, numero: number, avisos: string[]): QuestaoLida | null {
  const linhas = bloco.split("\n").map((l) => l.trim()).filter(Boolean);
  let enunciado = linhas[0].replace(/^\*\*\d+[.)]\*\*\s*/, "");
  let termo = linhas.find((l) => /^grupo:/i.test(l))?.replace(/^grupo:\s*/i, "") ?? null;
  const opcoes = linhas.flatMap((l) => {
    const m = l.match(/^[-*]\s*\[( |x|X|✅)?\]\s*(.+)$/);
    return m ? [{ texto: semMarcas(m[2].replace(/^[a-d]\)\s*/i, "")), correta: !!m[1]?.trim() }] : [];
  });
  const explicacao = linhas.find((l) => /^>\s*explicaci[oó]n:/i.test(l))?.replace(/^>\s*explicaci[oó]n:\s*/i, "") ?? null;
  enunciado = semMarcas(enunciado.replace(/^verdadero o falso:\s*/i, ""));
  enunciado = enunciado.charAt(0).toUpperCase() + enunciado.slice(1);
  termo = termo ? semMarcas(termo) : null;

  if (!enunciado || opcoes.length < 2 || opcoes.filter((o) => o.correta).length !== 1) {
    avisos.push(`Pregunta ${numero}: necesita al menos 2 opciones y exactamente una marcada con [x].`);
    return null;
  }
  const vf = opcoes.length === 2 && opcoes.map((o) => semAcento(o.texto)).sort().join() === "falso,verdadero";
  return { enunciado, tipo: vf ? "VERDADEIRO_FALSO" : "MULTIPLA_ESCOLHA", termo, explicacao: explicacao && semMarcas(explicacao), opcoes };
}

export function lerConteudo(texto: string): ConteudoLido {
  // Tira o bloco de código que envolve a resposta, se ela veio assim
  const limpo = texto.replace(/\r/g, "").trim().replace(/^`{3,}[a-z]*\n/i, "").replace(/\n`{3,}$/, "");
  const avisos: string[] = [];
  const saida: ConteudoLido = {
    descricaoCurta: null, objetivo: null, videoTitulo: null, videoDescricao: null, videoLegenda: null,
    artigo: null, tabelas: [], quizDescricao: null, questoes: [], termos: [], avisos,
  };

  for (const s of blocos(limpo, "##")) {
    const sub = () => Object.fromEntries(blocos(s.corpo, "###").map((b) => [b.nome, b.corpo || null]));
    if (s.nome.startsWith("informacion")) {
      const c = sub();
      saida.descricaoCurta = c["descripcion corta"] ? semMarcas(c["descripcion corta"]) : null;
      saida.objetivo = c["objetivo"] ?? null;
    } else if (s.nome.startsWith("video")) {
      const c = sub();
      saida.videoTitulo = c["titulo"] ? semMarcas(c["titulo"]) : null;
      saida.videoDescricao = c["descripcion"] ?? null;
      saida.videoLegenda = c["leyenda"] ?? null;
    } else if (s.nome.startsWith("articulo")) {
      saida.artigo = s.corpo || null;
    } else if (s.nome.startsWith("tabla")) {
      saida.tabelas = lerTabelas(s.corpo, avisos);
    } else if (s.nome.startsWith("cuestionario")) {
      saida.quizDescricao = s.corpo.match(/^descripci[oó]n:\s*(.+)$/im)?.[1].trim() ?? null;
      const questoes = s.corpo.split(/\n(?=\*\*\d+[.)]\*\*)/).filter((b) => /^\*\*\d+[.)]\*\*/.test(b.trim()));
      saida.questoes = questoes.flatMap((b, i) => lerQuestao(b.trim(), i + 1, avisos) ?? []);
    } else if (s.nome.startsWith("glosario")) {
      saida.termos = linhasDeTabela(s.corpo).slice(1)
        .filter((c) => c[0] && c[1])
        .map(([termo, definicao]) => ({ termo: termo.slice(0, 120), definicao: definicao.slice(0, 1000) }));
    }
  }
  return saida;
}
