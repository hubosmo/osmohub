import { MARCA, MARCA_ID } from "@/lib/brand";
import { OXIGENO_ICONE } from "./oxigeno-contornos";

// Desenho do ícone do app para ImageResponse (favicon da Apple, ícones do PWA). Sem variáveis CSS: o ImageResponse
// não as resolve, então as cores vêm de lib/brand.ts.
// `escala` = fração do quadrado ocupada pelo desenho (o ícone maskable precisa de mais margem).
export function IconeDaMarca({ tamanho, escala = 0.7, cantos = 0 }: { tamanho: number; escala?: number; cantos?: number }) {
  const lado = Math.round(tamanho * escala);
  return (
    <div
      style={{
        background: MARCA.corFundo,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: cantos,
      }}
    >
      {MARCA_ID === "oxigeno" ? <DesenhoOxigeno lado={lado} /> : <DesenhoOsmo lado={lado} />}
    </div>
  );
}

function DesenhoOsmo({ lado }: { lado: number }) {
  return (
    <svg viewBox="0 0 76 76" width={lado} height={lado} xmlns="http://www.w3.org/2000/svg">
      <path d="M 7 38 A 31 31 0 1 1 38 69" stroke={MARCA.corPrincipal} strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M 38 55 A 17 17 0 0 1 21 38" stroke={MARCA.corPrincipal} strokeWidth={7} strokeLinecap="round" fill="none" />
      <circle cx={38} cy={38} r={7} fill={MARCA.corPrincipal} />
    </svg>
  );
}

function DesenhoOxigeno({ lado }: { lado: number }) {
  const [x0, y0, x1, y1] = OXIGENO_ICONE.limites;
  const maior = Math.max(x1 - x0, y1 - y0);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const viewBox = `${cx - maior / 2} ${cy - maior / 2} ${maior} ${maior}`;
  return (
    <svg viewBox={viewBox} width={lado} height={lado} xmlns="http://www.w3.org/2000/svg">
      <path d={OXIGENO_ICONE.o} fill={MARCA.corPrincipal} />
      {/* O "2" do ícone é sempre branco (manual da marca) */}
      <path d={OXIGENO_ICONE.dois} fill="white" />
    </svg>
  );
}
