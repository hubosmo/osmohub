import type { CSSProperties } from "react";
import type { PassoDoMetodo } from "@/lib/brand";

// Mini desenho de cada passo de «así se estudia», só em traços (não é captura da plataforma): lê as cores do tema,
// então serve nos dois temas. O viewBox é o mesmo nos quatro, para os cartões ficarem do mesmo tamanho
const TRACO: CSSProperties = { stroke: "var(--text-muted)", fill: "none", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };
const DESTAQUE: CSSProperties = { stroke: "var(--accent)", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
const LINHA: CSSProperties = { fill: "var(--text-muted)", opacity: 0.45 };
const PREENCHE: CSSProperties = { fill: "var(--accent)" };
const MARCA: CSSProperties = { fill: "var(--accent)", opacity: 0.4 };

function Video() {
  return (
    <>
      <rect x="14" y="10" width="132" height="62" rx="9" style={TRACO} />
      <circle cx="80" cy="41" r="16" style={DESTAQUE} />
      <path d="M75 33 L89 41 L75 49 Z" style={PREENCHE} />
      <line x1="14" y1="86" x2="146" y2="86" style={TRACO} />
      <line x1="14" y1="86" x2="74" y2="86" className="d-anima d-barra" style={DESTAQUE} />
      <circle cx="74" cy="86" r="4" className="d-anima d-corre" style={PREENCHE} />
    </>
  );
}

function Articulo() {
  return (
    <>
      <rect x="18" y="10" width="64" height="9" rx="4.5" style={{ fill: "var(--text-primary)", opacity: 0.85 }} />
      <rect x="18" y="29" width="124" height="6" rx="3" style={LINHA} />
      <rect x="18" y="41" width="70" height="10" rx="3" className="d-anima d-barra" style={MARCA} />
      <rect x="18" y="43" width="124" height="6" rx="3" style={LINHA} />
      <rect x="18" y="57" width="108" height="6" rx="3" style={LINHA} />
      <rect x="18" y="69" width="124" height="6" rx="3" style={LINHA} />
      <rect x="18" y="81" width="76" height="6" rx="3" style={LINHA} />
    </>
  );
}

function Atlas() {
  return (
    <>
      <path d="M52 28 C72 8 104 16 110 40 C118 64 94 88 66 82 C38 76 32 46 52 28 Z" style={{ ...DESTAQUE, fill: "var(--accent)", fillOpacity: 0.14 }} />
      <circle cx="82" cy="34" r="3.5" className="d-anima d-ponto" style={{ ...PREENCHE, "--p": 0 } as CSSProperties} />
      <line x1="82" y1="34" x2="124" y2="20" style={TRACO} />
      <rect x="124" y="14" width="26" height="9" rx="4.5" style={LINHA} />
      <circle cx="98" cy="62" r="3.5" className="d-anima d-ponto" style={{ ...PREENCHE, "--p": 1 } as CSSProperties} />
      <line x1="98" y1="62" x2="124" y2="68" style={TRACO} />
      <rect x="124" y="63" width="26" height="9" rx="4.5" style={LINHA} />
      <circle cx="58" cy="54" r="3.5" className="d-anima d-ponto" style={{ ...PREENCHE, "--p": 2 } as CSSProperties} />
      <line x1="58" y1="54" x2="30" y2="80" style={TRACO} />
      <rect x="8" y="80" width="26" height="9" rx="4.5" style={LINHA} />
    </>
  );
}

function Cuestionario() {
  return (
    <>
      <rect x="14" y="10" width="132" height="22" rx="11" style={TRACO} />
      <circle cx="28" cy="21" r="4.5" style={TRACO} />
      <rect x="40" y="18" width="70" height="6" rx="3" style={LINHA} />
      <rect x="14" y="39" width="132" height="22" rx="11" style={{ ...DESTAQUE, fill: "var(--accent)", fillOpacity: 0.14 }} />
      <circle cx="28" cy="50" r="4.5" style={PREENCHE} />
      <rect x="40" y="47" width="58" height="6" rx="3" style={LINHA} />
      <path d="M124 50 L129 55 L138 44" pathLength={1} className="d-anima d-check" style={DESTAQUE} />
      <rect x="14" y="68" width="132" height="22" rx="11" style={TRACO} />
      <circle cx="28" cy="79" r="4.5" style={TRACO} />
      <rect x="40" y="76" width="82" height="6" rx="3" style={LINHA} />
    </>
  );
}

const DESENHOS: Record<PassoDoMetodo["id"], () => React.JSX.Element> = { video: Video, articulo: Articulo, atlas: Atlas, cuestionario: Cuestionario };

export function DesenhoDoPasso({ passo, vez = 0, className = "" }: { passo: PassoDoMetodo["id"]; vez?: number; className?: string }) {
  const Desenho = DESENHOS[passo];
  return (
    <div
      aria-hidden="true"
      className={`h-32 w-full max-w-[12rem] rounded-2xl border border-[var(--border)] p-2 md:h-40 md:max-w-[15rem] ${className}`}
      style={{ backgroundColor: "color-mix(in srgb, var(--bg-elevated) 55%, transparent)", "--vez": vez } as CSSProperties}
    >
      <svg viewBox="0 0 160 100" className="h-full w-full">
        <Desenho />
      </svg>
    </div>
  );
}
