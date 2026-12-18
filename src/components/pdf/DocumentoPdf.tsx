import { Document, Page, Text, View } from "@react-pdf/renderer";
import { MARCA } from "@/lib/brand";
import { FUNDO_DO_CURSO, type AlunoPdf, type DadosPdfTema } from "@/lib/pdf/tipos";
import { CORES, FONTE, comAlfa, corDoDocumento, limpar } from "@/lib/pdf/estilo";
import { htmlParaBlocos } from "@/lib/pdf/html-para-blocos";
import { BlocosPdf } from "./BlocosPdf";
import { TabelaPdf } from "./TabelaPdf";
import { CapaPdf } from "./CapaPdf";
import { Cabecalho, FundoDaFolha, LinhaDoSumario, MARGEM, Rodape, fonteDosTitulos } from "./PartesPdf";
import { portadaDe } from "@/lib/pdf/portada";

type Props = {
  // Na ordem do conteúdo; já sem o que o aluno não quis incluir
  temas: DadosPdfTema[];
  // Fundo já preparado (data URL em JPG) de cada área; sem ele, folha branca
  fundos: Record<string, string | null>;
  // Fundo escuro já preparado (desfocado e escurecido) da portada
  fundoCapa: string | null;
  // Ano de geração
  ano: number;
  // Quem gerou: sai na portada e no rodapé de todas as páginas
  aluno: AlunoPdf;
  // Página de cada tema (sem contar a portada), calculada numa primeira montagem, para o sumário
  paginas?: Record<string, number>;
  // Na primeira montagem, cada título anota aqui a página em que caiu
  registro?: Map<string, number>;
};

// PDF de um ou mais temas: portada, sumário (com mais de um tema), uma abertura por matéria (com mais de um tema) e,
// de cada tema, objetivo, artigo e tablas. Cada seção tem cabeçalho (UP e «área › tema»), rodapé e o fundo da área.
export function DocumentoPdf({ temas, fundos, fundoCapa, ano, aluno, paginas, registro }: Props) {
  const portada = portadaDe(temas);
  const destaqueCapa = corDoDocumento(portada.cor, MARCA.corPrincipal);
  const destaqueGeral = corDoDocumento(temas[0]?.corDestaque ?? null, MARCA.corPrincipal);
  const varios = temas.length > 1;
  const areas = agruparPorArea(temas);
  const glossario = montarGlossario(temas);
  const fundoDoCurso = fundos[FUNDO_DO_CURSO] ?? null;
  const fonteTitulo = fonteDosTitulos();

  return (
    <Document title={portada.titulo} author={MARCA.nome} subject={portada.grupos[0]?.titulo}>
      <CapaPdf portada={portada} fundo={fundoCapa} destaque={destaqueCapa} aluno={aluno} ano={ano} />

      {/* ── Sumário ── */}
      {varios && (
        <Page size="A4" wrap style={{ fontFamily: FONTE, color: CORES.texto, paddingTop: 70, paddingBottom: 56, paddingHorizontal: MARGEM }}>
          <FundoDaFolha fundo={fundoDoCurso} />
          <Cabecalho esquerda={temas[0].disciplina} direita="Contenido" destaque={destaqueGeral} />
          <Rodape aluno={aluno} />
          <Text style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 26, marginBottom: 16 }}>Contenido</Text>
          {areas.map((a) => (
            <View key={a.id} style={{ marginBottom: 12 }}>
              <Text minPresenceAhead={60} style={{ fontWeight: 700, fontSize: 12, color: corDoDocumento(a.temas[0].corDestaque, MARCA.corPrincipal), marginBottom: 7, marginTop: 4 }}>
                {limpar(a.nome)}
              </Text>
              {a.temas.map((t) => (
                <LinhaDoSumario key={t.id} id={t.id} titulo={t.titulo} pagina={paginas?.[t.id]} destaque={corDoDocumento(t.corDestaque, MARCA.corPrincipal)} />
              ))}
            </View>
          ))}
          {glossario.length > 0 && <LinhaDoSumario id="glosario" titulo="Glosario" pagina={paginas?.glosario} destaque={destaqueGeral} />}
        </Page>
      )}

      {areas.map((a) => {
        const destaque = corDoDocumento(a.temas[0].corDestaque, MARCA.corPrincipal);
        const fundo = fundos[a.id] ?? null;
        return [
          // Abertura da matéria: nome, descrição e os temas dela
          varios && (
            <Page key={`abertura-${a.id}`} size="A4" wrap style={{ fontFamily: FONTE, color: CORES.texto, paddingTop: 70, paddingBottom: 56, paddingHorizontal: MARGEM }}>
              <FundoDaFolha fundo={fundo} />
              <Cabecalho esquerda={a.temas[0].disciplina} direita={a.nome} destaque={destaque} />
              <Rodape aluno={aluno} />
              <View style={{ marginTop: 120 }}>
                <Text style={{ fontSize: 10, fontWeight: 700, color: destaque, textTransform: "uppercase", letterSpacing: 1.6 }}>{limpar(a.temas[0].disciplina)}</Text>
                <Text style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 36, lineHeight: 1.15, marginTop: 10 }}>{limpar(a.nome)}</Text>
                <View style={{ width: 70, height: 4, backgroundColor: destaque, marginTop: 18, marginBottom: 18 }} />
                {a.temas[0].areaDescricao && <Text style={{ fontSize: 12, lineHeight: 1.6, color: CORES.suave, marginBottom: 22 }}>{limpar(a.temas[0].areaDescricao)}</Text>}
                <Text style={{ fontSize: 9.5, fontWeight: 700, color: CORES.mudo, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                  {a.temas.length === 1 ? "Tema" : `${a.temas.length} temas`}
                </Text>
                {a.temas.map((t, i) => (
                  <Text key={t.id} style={{ fontSize: 11, lineHeight: 1.5, color: CORES.texto, marginBottom: 3 }}>
                    <Text style={{ fontWeight: 700, color: destaque }}>{i + 1}.  </Text>
                    {limpar(t.titulo)}
                  </Text>
                ))}
              </View>
            </Page>
          ),
          ...a.temas.map((t) => <PaginasDoTema key={t.id} tema={t} destaque={destaque} fundo={fundo} aluno={aluno} registro={registro} />),
        ];
      })}

      {/* ── Glossário: os termos marcados nos artigos escolhidos, em ordem alfabética ── */}
      {glossario.length > 0 && (
        <Page size="A4" wrap style={{ fontFamily: FONTE, color: CORES.texto, paddingTop: 70, paddingBottom: 56, paddingHorizontal: MARGEM }}>
          <FundoDaFolha fundo={fundoDoCurso} />
          <Cabecalho esquerda={temas[0].disciplina} direita="Glosario" destaque={destaqueGeral} />
          <Rodape aluno={aluno} />
          <Text
            id="t-glosario"
            style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 26, marginBottom: 14 }}
            render={({ pageNumber }) => {
              registro?.set("glosario", pageNumber - 1);
              return "Glosario";
            }}
          />
          {glossario.map((g) => (
            <View key={g.letra}>
              <Text minPresenceAhead={50} style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 16, color: destaqueGeral, marginTop: 8, marginBottom: 5 }}>{g.letra}</Text>
              {g.termos.map((x) => (
                <View key={x.termo} wrap={false} style={{ marginBottom: 7 }}>
                  <Text style={{ fontSize: 10, lineHeight: 1.45 }}>
                    <Text style={{ fontWeight: 700 }}>{limpar(x.termo)}</Text>
                    {"  —  "}{limpar(x.definicao)}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </Page>
      )}
    </Document>
  );
}

function PaginasDoTema({ tema, destaque, fundo, aluno, registro }: { tema: DadosPdfTema; destaque: string; fundo: string | null; aluno: AlunoPdf; registro?: Map<string, number> }) {
  const fonteTitulo = fonteDosTitulos();
  const objetivo = tema.objetivo ? htmlParaBlocos(tema.objetivo) : null;
  const temObjetivo = !!objetivo && (objetivo.content?.length ?? 0) > 0;

  return (
    <Page size="A4" wrap style={{ fontFamily: FONTE, color: CORES.texto, paddingTop: 70, paddingBottom: 56, paddingHorizontal: MARGEM }}>
      <FundoDaFolha fundo={fundo} />
      <Cabecalho esquerda={tema.disciplina} direita={`${tema.area}  ›  ${tema.titulo}`} destaque={destaque} />
      <Rodape aluno={aluno} />

      {/* O título anota a página em que caiu (primeira montagem) e é o destino dos links do sumário */}
      <Text
        id={`t-${tema.id}`}
        style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 24, color: CORES.texto, marginBottom: 4 }}
        render={({ pageNumber }) => {
          registro?.set(tema.id, pageNumber - 1);
          return limpar(tema.titulo);
        }}
      />
      <Text style={{ fontSize: 9, color: CORES.mudo, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1 }}>{limpar(tema.area)}</Text>

      {temObjetivo && objetivo && (
        <View wrap={false} style={{ backgroundColor: comAlfa(destaque, 0.09), borderLeftWidth: 3, borderLeftColor: destaque, padding: 11, marginBottom: 14 }}>
          <Text style={{ fontWeight: 700, fontSize: 10.5, color: destaque, marginBottom: 5 }}>Objetivos de aprendizaje</Text>
          <BlocosPdf conteudo={objetivo} destaque={destaque} tamanho={10} />
        </View>
      )}

      {tema.artigo && <BlocosPdf conteudo={tema.artigo} destaque={destaque} />}

      {tema.tabelas.length > 0 && (
        <View>
          <Text minPresenceAhead={90} style={{ fontWeight: 700, fontSize: 14, color: destaque, marginTop: 14, marginBottom: 8 }}>Tablas de resumen</Text>
          {tema.tabelas.map((tb, i) => <TabelaPdf key={i} tabela={tb} destaque={destaque} />)}
        </View>
      )}
    </Page>
  );
}

type GrupoDoGlossario = { letra: string; termos: { termo: string; definicao: string }[] };

// Termos sem repetir, em ordem alfabética (sem contar acentos) e agrupados pela inicial
function montarGlossario(temas: DadosPdfTema[]): GrupoDoGlossario[] {
  const unicos = new Map<string, { termo: string; definicao: string }>();
  for (const t of temas) for (const x of t.termos) if (!unicos.has(x.termo)) unicos.set(x.termo, x);
  const ordenados = [...unicos.values()].sort((a, b) => a.termo.localeCompare(b.termo, "es"));
  const grupos: GrupoDoGlossario[] = [];
  for (const x of ordenados) {
    const letra = x.termo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase() || "#";
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.letra === letra) ultimo.termos.push(x);
    else grupos.push({ letra, termos: [x] });
  }
  return grupos;
}

type GrupoDeArea = { id: string; nome: string; temas: DadosPdfTema[] };

// Os temas já vêm na ordem do conteúdo, então as áreas saem agrupadas e na ordem certa
function agruparPorArea(temas: DadosPdfTema[]): GrupoDeArea[] {
  const grupos: GrupoDeArea[] = [];
  for (const t of temas) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.id === t.areaId) ultimo.temas.push(t);
    else grupos.push({ id: t.areaId, nome: t.area, temas: [t] });
  }
  return grupos;
}
