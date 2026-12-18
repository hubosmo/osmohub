import { Image, Link, Text, View } from "@react-pdf/renderer";
import { MARCA } from "@/lib/brand";
import { CORES, FONTE, FONTE_CAPA, limpar } from "@/lib/pdf/estilo";
import type { AlunoPdf } from "@/lib/pdf/tipos";
import { rotuloDoLogo } from "@/lib/rotulo-do-logo";

export const FOLHA = { width: 595.28, height: 841.89 };
export const MARGEM = 48;

// Fonte dos títulos: a das capas quando a marca a usa; sem ela, o negrito do texto
export const fonteDosTitulos = (): string => (MARCA.recursos.tituloCapa ? FONTE_CAPA : FONTE);

// Fundo suave da folha, repetido em todas as páginas da seção. Sempre `fixed`: fora do fluxo da página, uma imagem do
// tamanho da folha não cabe e o PDF ganharia uma página em branco só com ela.
export function FundoDaFolha({ fundo }: { fundo: string | null }) {
  if (!fundo) return null;
  // eslint-disable-next-line jsx-a11y/alt-text -- Image do react-pdf desenha no PDF, não é a tag <img> (não tem alt)
  return <Image src={fundo} fixed style={{ position: "absolute", top: 0, left: 0, ...FOLHA }} />;
}

// Cabeçalho de todas as páginas de uma seção: a UP à esquerda e «área › tema» à direita
export function Cabecalho({ esquerda, direita, destaque }: { esquerda: string; direita: string; destaque: string }) {
  return (
    <View fixed style={{ position: "absolute", top: 26, left: MARGEM, right: MARGEM, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 7, borderBottomWidth: 1, borderBottomColor: CORES.linha }}>
      <Text style={{ fontFamily: fonteDosTitulos(), fontWeight: 700, fontSize: 14, color: destaque }}>{limpar(esquerda)}</Text>
      <Text style={{ fontSize: 8.5, color: CORES.mudo, maxWidth: 330, textAlign: "right" }}>{limpar(direita)}</Text>
    </View>
  );
}

// Rodapé: a marca, quem gerou o PDF (nome e e-mail) e «Página X de Y», sem contar a portada
export function Rodape({ aluno }: { aluno: AlunoPdf }) {
  return (
    <View fixed style={{ position: "absolute", bottom: 24, left: MARGEM, right: MARGEM, flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ fontSize: 8, color: CORES.mudo, width: 60 }}>{MARCA.nome}</Text>
      <Text style={{ fontSize: 8, color: CORES.mudo, flex: 1, textAlign: "center", maxLines: 1 }}>{limpar(`${aluno.nome} · ${aluno.email}`)}</Text>
      <Text style={{ fontSize: 8, color: CORES.mudo, width: 70, textAlign: "right" }} render={({ pageNumber, totalPages }) => `Página ${pageNumber - 1} de ${totalPages - 1}`} />
    </View>
  );
}

// «Oxígeno» com o "o₂" na cor de destaque, na fonte das capas (como o logo), e o nome do nível embaixo do "o₂" como no
// logo do cabeçalho do site; a Osmo escreve o nome em negrito
export function Logo({ destaque, nivel, corTexto = CORES.texto }: { destaque: string; nivel: string | null; corTexto?: string }) {
  if (!MARCA.recursos.tituloCapa) {
    return <Text style={{ fontWeight: 700, fontSize: 26, color: destaque }}>{MARCA.nome}</Text>;
  }
  const base = MARCA.nome.slice(0, -1);
  return (
    <View style={{ alignSelf: "flex-start" }}>
      <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: 34, color: corTexto }}>
        {base}
        <Text style={{ color: destaque }}>o</Text>
        <Text style={{ color: destaque, fontSize: 18 }}>2</Text>
      </Text>
      {nivel && (
        // Alinhado à direita, terminando sob o "o" (o "2" fica à direita dele)
        <Text style={{ fontFamily: FONTE_CAPA, fontWeight: 700, fontSize: 15, color: destaque, textAlign: "right", marginTop: -5, paddingRight: 11 }}>
          {limpar(rotuloDoLogo(nivel))}
        </Text>
      )}
    </View>
  );
}

// Uma linha do sumário: título, pontilhado e página; clicável até o tema
export function LinhaDoSumario({ id, titulo, pagina, destaque }: { id: string; titulo: string; pagina: number | undefined; destaque: string }) {
  return (
    <Link src={`#t-${id}`} style={{ textDecoration: "none", color: CORES.texto }}>
      <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 6 }}>
        <Text style={{ fontSize: 10.5, color: CORES.texto, maxWidth: 400 }}>{limpar(titulo)}</Text>
        <View style={{ flex: 1, borderBottomWidth: 1, borderBottomStyle: "dotted", borderBottomColor: CORES.linha, marginHorizontal: 5, marginBottom: 3 }} />
        <Text style={{ fontSize: 10.5, fontWeight: 700, color: destaque }}>{pagina ?? ""}</Text>
      </View>
    </Link>
  );
}
