import { Page, Text, View } from "@react-pdf/renderer";
import { MARCA } from "@/lib/brand";
import { partirNome } from "@/lib/titulo-capa";
import type { Portada } from "@/lib/pdf/portada";
import type { AlunoPdf } from "@/lib/pdf/tipos";
import { FONTE, FONTE_CAPA, limpar } from "@/lib/pdf/estilo";
import { FundoDaFolha, Logo } from "./PartesPdf";

// A capa tem sempre fundo escuro: sobre ele o texto é branco. Escritas em rgb() (ver lib/pdf/estilo.ts).
const BRANCO = "rgb(255, 255, 255)";
const BRANCO_SUAVE = "rgba(255, 255, 255, 0.78)";
const TINTA = "rgb(16, 18, 30)";

// Título como o do site (.titulo-capa em globals.css): duas formas arredondadas na fonte New Era Casual. A de cima é
// branca, em minúsculas, 0,82× o tamanho e inclinada; a de baixo vem na cor, em MAIÚSCULAS, e entra por baixo da de
// cima. As medidas são as do CSS, em múltiplos do tamanho da fonte; o tamanho cai conforme o nome é longo.
function TituloDaCapa({ nome, cor }: { nome: string; cor: string }) {
  const [cima, baixo] = partirNome(nome);
  const maior = Math.max(cima.length, baixo.length);
  const t = maior > 16 ? 40 : maior > 11 ? 54 : 66;
  const c = t * 0.82;
  // O react-pdf pinta na ordem do código (não respeita zIndex): a forma de baixo vem primeiro e a de cima depois, para
  // ficar por cima dela; `column-reverse` mantém a de cima visualmente acima
  return (
    <View style={{ alignItems: "center", flexDirection: "column-reverse" }}>
      <View style={{ backgroundColor: cor, borderRadius: t * 0.55, paddingTop: cima ? t * 0.24 : t * 0.12, paddingBottom: t * 0.16, paddingHorizontal: t * 0.6 }}>
        <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: t, color: BRANCO, textTransform: "uppercase" }}>{limpar(baixo)}</Text>
      </View>
      {cima && (
        <View style={{ backgroundColor: BRANCO, borderRadius: c * 0.55, paddingTop: c * 0.12, paddingBottom: c * 0.2, paddingHorizontal: c * 0.7, marginBottom: -t * 0.22, transform: "rotate(-1.5deg)" }}>
          <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: c, color: TINTA, textTransform: "lowercase" }}>{limpar(cima)}</Text>
        </View>
      )}
    </View>
  );
}

type Props = { portada: Portada; fundo: string | null; destaque: string; aluno: AlunoPdf; ano: number };

// Portada: fundo escuro com pouco desfoque, título grande no centro, embaixo à esquerda a UP e o que o PDF traz, e no
// rodapé o ano e quem gerou o PDF
export function CapaPdf({ portada, fundo, destaque, aluno, ano }: Props) {
  return (
    <Page size="A4" style={{ fontFamily: FONTE, backgroundColor: MARCA.corFundo }}>
      <FundoDaFolha fundo={fundo} />
      <View style={{ flex: 1, paddingHorizontal: 56, paddingTop: 52, paddingBottom: 46 }}>
        <Logo destaque={destaque} nivel={portada.nivelDoLogo} corTexto={BRANCO} />

        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <TituloDaCapa nome={portada.titulo} cor={destaque} />
          {portada.subtitulo && <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: 15, color: BRANCO, marginTop: 14 }}>{limpar(portada.subtitulo)}</Text>}
        </View>

        <View>
          {portada.grupos.map((g) => (
            <View key={g.titulo} style={{ marginBottom: 12 }}>
              <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: 20, color: BRANCO, marginBottom: 4 }}>{limpar(g.titulo)}</Text>
              {g.linhas.map((l) => (
                <Text key={l} style={{ fontSize: 11.5, lineHeight: 1.5, color: BRANCO_SUAVE }}>{limpar(l)}</Text>
              ))}
            </View>
          ))}

          <View style={{ marginTop: 26 }}>
            <Text style={{ fontSize: 10.5, fontWeight: 700, color: BRANCO }}>{ano}</Text>
            <Text style={{ fontSize: 9.5, color: BRANCO_SUAVE, marginTop: 3 }}>
              <Text style={{ fontWeight: 700, color: BRANCO }}>{limpar(aluno.nome)}</Text>
              {"  ·  "}{limpar(aluno.email)}
            </Text>
          </View>
        </View>
      </View>
    </Page>
  );
}

