import { Text, View } from "@react-pdf/renderer";
import type { TabelaParaPdf } from "@/lib/pdf/tipos";
import { CORES, comAlfa, limpar } from "@/lib/pdf/estilo";

// Tabela do tema: título em faixa colorida e linhas que não se partem entre páginas. Mostra tudo (no site, as de
// estudo escondem as respostas até o aluno pedir).
export function TabelaPdf({ tabela, destaque }: { tabela: TabelaParaPdf; destaque: string }) {
  const colunas = 2 + tabela.cabecalhos.length;
  const titulos = ["Concepto", "Descripción", ...tabela.cabecalhos];
  // A primeira coluna (conceito) é mais estreita; as demais dividem o resto
  const largura = (i: number) => (i === 0 ? (colunas === 2 ? "32%" : "24%") : `${(100 - (colunas === 2 ? 32 : 24)) / (colunas - 1)}%`);

  return (
    <View style={{ marginBottom: 14, borderWidth: 1, borderColor: CORES.linha }}>
      <Text
        minPresenceAhead={70}
        style={{ fontWeight: 700, fontSize: 11, color: destaque, backgroundColor: comAlfa(destaque, 0.1), paddingVertical: 6, paddingHorizontal: 9 }}
      >
        {limpar(tabela.titulo)}
      </Text>
      {tabela.cabecalhos.length > 0 && (
        <View style={{ flexDirection: "row", backgroundColor: "rgba(120, 128, 144, 0.1)", borderTopWidth: 1, borderTopColor: CORES.linha }} wrap={false}>
          {titulos.map((t, i) => (
            <Text key={i} style={{ width: largura(i), padding: 5, fontSize: 8, fontWeight: 700, color: CORES.mudo, textTransform: "uppercase" }}>
              {limpar(t)}
            </Text>
          ))}
        </View>
      )}
      {tabela.linhas.map((l, li) => {
        const celulas = [l.categoria, l.conteudo, ...tabela.cabecalhos.map((_, i) => l.extras[i] ?? "")];
        return (
          <View key={li} wrap={false} style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: CORES.linha }}>
            {celulas.map((c, i) => (
              <Text key={i} style={{ width: largura(i), padding: 5, fontSize: 9.5, lineHeight: 1.4, color: CORES.texto, fontWeight: i === 0 ? 700 : 400 }}>
                {limpar(c)}
              </Text>
            ))}
          </View>
        );
      })}
    </View>
  );
}
