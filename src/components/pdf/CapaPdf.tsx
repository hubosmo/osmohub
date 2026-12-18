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

// Título no estilo das capas do site: duas formas arredondadas na fonte New Era Casual, a de cima branca e em
// minúsculas, a de baixo na cor e em MAIÚSCULAS. O tamanho cai conforme o nome é longo, para caber na folha.
function TituloDaCapa({ nome, cor }: { nome: string; cor: string }) {
  const [cima, baixo] = partirNome(nome);
  const maior = Math.max(cima.length, baixo.length);
  const tamanho = maior > 16 ? 38 : maior > 10 ? 50 : 58;
  const forma = (fonte: number) => ({ borderRadius: fonte * 0.42, paddingHorizontal: fonte * 0.5, paddingTop: fonte * 0.12, paddingBottom: fonte * 0.2 });
  return (
    <View style={{ alignItems: "center" }}>
      {cima && (
        <View style={{ ...forma(tamanho * 0.7), backgroundColor: BRANCO, zIndex: 1 }}>
          <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: tamanho * 0.7, color: TINTA, textTransform: "lowercase" }}>{limpar(cima)}</Text>
        </View>
      )}
      <View style={{ ...forma(tamanho), backgroundColor: cor, marginTop: cima ? -tamanho * 0.1 : 0 }}>
        <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: tamanho, color: BRANCO, textTransform: "uppercase" }}>{limpar(baixo)}</Text>
      </View>
    </View>
  );
}

type Props = { portada: Portada; fundo: string | null; destaque: string; aluno: AlunoPdf; ano: number };

// Portada: fundo escuro desfocado, título grande no centro, embaixo à esquerda a UP e o que o PDF traz, e no
// rodapé o ano e quem gerou o PDF
export function CapaPdf({ portada, fundo, destaque, aluno, ano }: Props) {
  return (
    <Page size="A4" style={{ fontFamily: FONTE, backgroundColor: MARCA.corFundo }}>
      <FundoDaFolha fundo={fundo} />
      <View style={{ flex: 1, paddingHorizontal: 56, paddingTop: 52, paddingBottom: 46 }}>
        <Logo destaque={destaque} nivel={null} corTexto={BRANCO} />

        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <TituloDaCapa nome={portada.titulo} cor={destaque} />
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

