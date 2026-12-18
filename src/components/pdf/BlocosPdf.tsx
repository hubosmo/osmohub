import { Link, Text, View } from "@react-pdf/renderer";
import type { ComponentProps, ReactNode } from "react";
import type { JSONContent } from "@tiptap/react";
import { CORES, FONTE, limpar } from "@/lib/pdf/estilo";

// O estilo do View é o mesmo do Text, sem a variante de SVG que o Text também aceita
type EstiloTexto = ComponentProps<typeof View>["style"];

// Desenha o conteúdo do editor (Tiptap, em JSON) com os componentes do react-pdf: títulos, parágrafos, listas,
// citações, código, regra e as marcas de texto (negrito, itálico, sublinhado, tachado, grifado, link, código).
// As marcas de definição e de enlace entre temas viram texto comum no PDF.
export function BlocosPdf({ conteudo, destaque, tamanho = 10.5 }: { conteudo: JSONContent; destaque: string; tamanho?: number }) {
  return <>{(conteudo.content ?? []).map((no, i) => <Bloco key={i} no={no} destaque={destaque} tamanho={tamanho} />)}</>;
}

type Props = { no: JSONContent; destaque: string; tamanho: number };

function Bloco({ no, destaque, tamanho }: Props): ReactNode {
  const filhos = no.content ?? [];
  switch (no.type) {
    case "heading": {
      const nivel = Number(no.attrs?.level ?? 2);
      const grande = nivel <= 2;
      return (
        <Text
          minPresenceAhead={60}
          style={{
            fontWeight: 700, color: grande ? destaque : CORES.texto, fontSize: nivel === 1 ? 17 : nivel === 2 ? 14 : 12,
            marginTop: grande ? 16 : 11, marginBottom: 5, textAlign: alinhamento(no),
          }}
        >
          <Inline nos={filhos} />
        </Text>
      );
    }
    case "paragraph":
      return filhos.length === 0 ? null : (
        <Text style={{ fontSize: tamanho, lineHeight: 1.5, color: CORES.texto, marginBottom: 6, textAlign: alinhamento(no) }}>
          <Inline nos={filhos} />
        </Text>
      );
    case "bulletList":
    case "orderedList": {
      const inicio = Number(no.attrs?.start ?? 1);
      return (
        <View style={{ marginBottom: 4, marginLeft: 4 }}>
          {filhos.map((item, i) => (
            <View key={i} style={{ flexDirection: "row", marginBottom: 2 }} wrap={false}>
              <Text style={{ width: 16, fontSize: tamanho, lineHeight: 1.5, color: destaque, fontWeight: 700 }}>
                {no.type === "bulletList" ? "•" : `${inicio + i}.`}
              </Text>
              <View style={{ flex: 1 }}>
                {(item.content ?? []).map((f, j) => <Bloco key={j} no={f} destaque={destaque} tamanho={tamanho} />)}
              </View>
            </View>
          ))}
        </View>
      );
    }
    case "blockquote":
      return (
        <View style={{ borderLeftWidth: 2, borderLeftColor: destaque, paddingLeft: 10, marginVertical: 6 }}>
          {filhos.map((f, i) => <Bloco key={i} no={f} destaque={destaque} tamanho={tamanho} />)}
        </View>
      );
    case "codeBlock":
      return (
        <Text style={{ fontFamily: "Courier", fontSize: tamanho - 1, color: CORES.texto, backgroundColor: "rgba(120, 128, 144, 0.12)", padding: 8, marginBottom: 6 }}>
          {limpar(filhos.map((f) => f.text ?? "").join(""))}
        </Text>
      );
    case "horizontalRule":
      return <View style={{ borderBottomWidth: 1, borderBottomColor: CORES.linha, marginVertical: 10 }} />;
    default:
      return null;
  }
}

function alinhamento(no: JSONContent): "left" | "center" | "right" | "justify" {
  const a = no.attrs?.textAlign;
  return a === "center" || a === "right" || a === "justify" ? a : "left";
}

function Inline({ nos }: { nos: JSONContent[] }) {
  return (
    <>
      {nos.map((no, i) => {
        if (no.type === "hardBreak") return <Text key={i}>{"\n"}</Text>;
        if (no.type !== "text") return null;
        const marcas = no.marks ?? [];
        const tem = (t: string) => marcas.some((m) => m.type === t);
        const link = marcas.find((m) => m.type === "link");
        const decoracao: string[] = [];
        if (tem("underline") || link) decoracao.push("underline");
        if (tem("strike")) decoracao.push("line-through");
        const estilo: EstiloTexto = {
          ...(tem("bold") ? { fontWeight: 700 } : {}),
          ...(tem("italic") ? { fontStyle: "italic" } : {}),
          ...(decoracao.length ? { textDecoration: decoracao.join(" ") as "underline" } : {}),
          ...(tem("highlight") ? { backgroundColor: CORES.grifado } : {}),
          ...(tem("code") ? { fontFamily: "Courier" } : {}),
          ...(link ? { color: CORES.suave } : {}),
        };
        const texto = limpar(no.text ?? "");
        const href = typeof link?.attrs?.href === "string" ? link.attrs.href : null;
        return href && /^https?:\/\//.test(href)
          ? <Link key={i} src={href} style={{ ...estiloPlano(estilo), fontFamily: FONTE }}>{texto}</Link>
          : <Text key={i} style={estilo}>{texto}</Text>;
      })}
    </>
  );
}

// O estilo do link precisa ser um objeto simples
function estiloPlano(e: EstiloTexto): Record<string, string | number> {
  return (e && !Array.isArray(e) ? e : {}) as Record<string, string | number>;
}
