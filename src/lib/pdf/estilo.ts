import { Font } from "@react-pdf/renderer";
import { corLegivel } from "@/lib/cor";

// O PDF não lê variáveis CSS: aqui ficam as cores neutras do documento (sempre sobre papel branco). O destaque vem do
// banco (cor do nível) ou de MARCA.corPrincipal. Escritas em rgb() para não contar como cor hex nova no check:colors.
export const CORES = {
  texto: "rgb(28, 32, 46)",
  suave: "rgb(74, 82, 100)",
  mudo: "rgb(118, 126, 142)",
  linha: "rgb(208, 213, 222)",
  papel: "rgb(255, 255, 255)",
  grifado: "rgb(255, 240, 150)",
} as const;

const HEX = /^#([0-9a-fA-F]{6})$/;

// Cor com transparência (0 a 1) a partir de um hex do banco; sem hex válido, cinza claro
export function comAlfa(hex: string, alfa: number): string {
  const m = HEX.exec(hex);
  if (!m) return `rgba(120, 128, 144, ${alfa})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
}

// Escolhe a cor de destaque do documento; cores claras demais (amarelo, verde-limão) são escurecidas para o texto
// continuar legível sobre o papel branco
export function corDoDocumento(doBanco: string | null, daMarca: string): string {
  return doBanco && HEX.test(doBanco) ? corLegivel(doBanco) : daMarca;
}

// A fonte do PDF não tem estas setas e sinais; troca por equivalentes que ela tem
export function limpar(texto: string): string {
  return texto.replace(/→/g, "›").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/ /g, " ");
}

export const FONTE = "NotoSans";
export const FONTE_CAPA = "NewEraCasual";

let registradas = false;

// Registra as fontes (Noto Sans cobre subíndices, letras gregas e acentos; New Era Casual é a fonte das capas).
// Os arquivos ficam em public/fonts/pdf e são baixados só quando o aluno pede o PDF.
export function registrarFontes(): void {
  if (registradas) return;
  registradas = true;
  const base = `${window.location.origin}/fonts/pdf`;
  Font.register({
    family: FONTE,
    fonts: [
      { src: `${base}/NotoSans-Regular.ttf`, fontWeight: 400 },
      { src: `${base}/NotoSans-Italic.ttf`, fontWeight: 400, fontStyle: "italic" },
      { src: `${base}/NotoSans-Bold.ttf`, fontWeight: 700 },
      { src: `${base}/NotoSans-BoldItalic.ttf`, fontWeight: 700, fontStyle: "italic" },
    ],
  });
  Font.register({ family: FONTE_CAPA, src: `${base}/NewEraCasual-Bold.ttf` });
  // Sem separação silábica: em espanhol o corte automático de palavras sai errado
  Font.registerHyphenationCallback((palavra) => [palavra]);
}
