import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import { MARCA } from "@/lib/brand";
import type { DadosPdfTema } from "@/lib/pdf/tipos";
import { CORES, FONTE, FONTE_CAPA, comAlfa, corDoDocumento, limpar } from "@/lib/pdf/estilo";
import { rotuloDoLogo } from "@/lib/rotulo-do-logo";
import { htmlParaBlocos } from "@/lib/pdf/html-para-blocos";
import { BlocosPdf } from "./BlocosPdf";
import { TabelaPdf } from "./TabelaPdf";

const FOLHA = { width: 595.28, height: 841.89 };
const MARGEM = 48;

type Props = {
  dados: DadosPdfTema;
  // Fundo já preparado (data URL em JPG), ou null para folha branca
  fundo: string | null;
  // Data de geração, já formatada
  data: string;
};

// PDF de um tema: portada, e depois objetivo, artigo e tabelas, com cabeçalho (UP, área e tema), rodapé e o fundo
// suave da área. A fonte das capas só entra quando a marca a usa; sem ela, a fonte do texto em negrito.
export function DocumentoTema({ dados, fundo, data }: Props) {
  const destaque = corDoDocumento(dados.corDestaque, MARCA.corPrincipal);
  const fonteTitulo = MARCA.recursos.tituloCapa ? FONTE_CAPA : FONTE;
  // eslint-disable-next-line jsx-a11y/alt-text -- Image do react-pdf desenha no PDF, não é a tag <img> (não tem alt)
  const fundoDaFolha = fundo ? <Image src={fundo} fixed style={{ position: "absolute", top: 0, left: 0, ...FOLHA }} /> : null;
  const objetivo = dados.objetivo ? htmlParaBlocos(dados.objetivo) : null;
  const temObjetivo = !!objetivo && (objetivo.content?.length ?? 0) > 0;

  return (
    <Document title={`${dados.titulo} — ${dados.area}`} author={MARCA.nome} subject={`${dados.disciplina} · ${dados.area}`}>
      {/* ── Portada ── */}
      <Page size="A4" style={{ fontFamily: FONTE, color: CORES.texto }}>
        {fundoDaFolha}
        <View style={{ position: "absolute", top: 0, left: 0, width: 14, height: FOLHA.height, backgroundColor: destaque }} />
        <View style={{ paddingHorizontal: 64, paddingTop: 58, flex: 1 }}>
          <Logo destaque={destaque} fonte={fonteTitulo} nivel={dados.area} />

          <View style={{ marginTop: 190 }}>
            <Text style={{ fontSize: 10, fontWeight: 700, color: destaque, textTransform: "uppercase", letterSpacing: 1.6 }}>
              {limpar(dados.disciplina)}  ·  {limpar(dados.area)}
            </Text>
            <Text style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 40, lineHeight: 1.15, color: CORES.texto, marginTop: 12 }}>
              {limpar(dados.titulo)}
            </Text>
            <View style={{ width: 70, height: 4, backgroundColor: destaque, marginTop: 20, marginBottom: 20 }} />
            {dados.descricaoCurta && (
              <Text style={{ fontSize: 12.5, lineHeight: 1.6, color: CORES.suave }}>{limpar(dados.descricaoCurta)}</Text>
            )}
          </View>

          <View style={{ marginTop: "auto", paddingBottom: 56 }}>
            <Text style={{ fontSize: 9.5, color: CORES.suave }}>{limpar(dados.curso)}</Text>
            <Text style={{ fontSize: 9.5, color: CORES.mudo, marginTop: 3 }}>Material de estudio generado el {data}</Text>
          </View>
        </View>
      </Page>

      {/* ── Conteúdo ── */}
      <Page size="A4" wrap style={{ fontFamily: FONTE, color: CORES.texto, paddingTop: 70, paddingBottom: 56, paddingHorizontal: MARGEM }}>
        {fundoDaFolha}

        <View fixed style={{ position: "absolute", top: 26, left: MARGEM, right: MARGEM, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 7, borderBottomWidth: 1, borderBottomColor: CORES.linha }}>
          <Text style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 14, color: destaque }}>{limpar(dados.disciplina)}</Text>
          <Text style={{ fontSize: 8.5, color: CORES.mudo, maxWidth: 330, textAlign: "right" }}>
            {limpar(dados.area)}  ›  {limpar(dados.titulo)}
          </Text>
        </View>

        <View fixed style={{ position: "absolute", bottom: 24, left: MARGEM, right: MARGEM, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 8, color: CORES.mudo }}>{MARCA.nome}</Text>
          <Text style={{ fontSize: 8, color: CORES.mudo }} render={({ pageNumber, totalPages }) => `Página ${pageNumber - 1} de ${totalPages - 1}`} />
        </View>

        <Text style={{ fontFamily: fonteTitulo, fontWeight: 700, fontSize: 24, color: CORES.texto, marginBottom: 4 }}>{limpar(dados.titulo)}</Text>
        <Text style={{ fontSize: 9, color: CORES.mudo, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1 }}>{limpar(dados.area)}</Text>

        {temObjetivo && objetivo && (
          <View wrap={false} style={{ backgroundColor: comAlfa(destaque, 0.09), borderLeftWidth: 3, borderLeftColor: destaque, padding: 11, marginBottom: 14 }}>
            <Text style={{ fontWeight: 700, fontSize: 10.5, color: destaque, marginBottom: 5 }}>Objetivos de aprendizaje</Text>
            <BlocosPdf conteudo={objetivo} destaque={destaque} tamanho={10} />
          </View>
        )}

        {dados.artigo && <BlocosPdf conteudo={dados.artigo} destaque={destaque} />}

        {dados.tabelas.length > 0 && (
          <View>
            <Text minPresenceAhead={90} style={{ fontWeight: 700, fontSize: 14, color: destaque, marginTop: 14, marginBottom: 8 }}>Tablas de resumen</Text>
            {dados.tabelas.map((t, i) => <TabelaPdf key={i} tabela={t} destaque={destaque} />)}
          </View>
        )}
      </Page>
    </Document>
  );
}

// «Oxígeno» com o "o₂" na cor de destaque, na fonte das capas (como o logo), e o nome da área embaixo do "o₂" como no
// logo do cabeçalho do site; a Osmo escreve o nome em negrito
function Logo({ destaque, fonte, nivel }: { destaque: string; fonte: string; nivel: string }) {
  if (!MARCA.recursos.tituloCapa) {
    return <Text style={{ fontWeight: 700, fontSize: 26, color: destaque }}>{MARCA.nome}</Text>;
  }
  const base = MARCA.nome.slice(0, -1);
  return (
    <View style={{ alignSelf: "flex-start" }}>
      <Text style={{ fontFamily: fonte, fontWeight: 700, fontSize: 34, color: CORES.texto }}>
        {base}
        <Text style={{ color: destaque }}>o</Text>
        <Text style={{ color: destaque, fontSize: 18 }}>2</Text>
      </Text>
      {/* Alinhado à direita, terminando sob o "o" (o "2" fica à direita dele) */}
      <Text style={{ fontFamily: fonte, fontWeight: 700, fontSize: 15, color: destaque, textAlign: "right", marginTop: -5, paddingRight: 11 }}>
        {limpar(rotuloDoLogo(nivel))}
      </Text>
    </View>
  );
}
