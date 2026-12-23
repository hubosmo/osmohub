// Capa das pastas de «Mi plan» desenhada em código (sem imagem), para a marca que não tem capa própria
// (`MARCA.recursos.capaMiPlan` nulo): degradê na cor de destaque, textura discreta de moléculas (hexágonos)
// e o átomo do logo, com órbitas finas que desbotam nas pontas. No hover as órbitas giram um pouco (.orbitas-capa).
const CX = 50;
const CY = 52;
const RX = 38;
const RY = 15;
const ORBITAS = [0, 60, 120];
// Hexágono de raio 5 (honeycomb): o desenho se repete a cada 15 × 8,66
const R = 5;
const H = R * Math.sqrt(3);

// Ponto da órbita (elipse girada `graus`) no ângulo `t`, para os elétrons ficarem exatamente sobre a linha
function pontoNaOrbita(graus: number, t: number): [number, number] {
  const g = (graus * Math.PI) / 180;
  const a = (t * Math.PI) / 180;
  const x = RX * Math.cos(a);
  const y = RY * Math.sin(a);
  return [CX + x * Math.cos(g) - y * Math.sin(g), CY + x * Math.sin(g) + y * Math.cos(g)];
}
const ELETRONS = [pontoNaOrbita(0, 0), pontoNaOrbita(60, 205), pontoNaOrbita(120, 95)];

function hexagono(cx: number, cy: number): string {
  const p = [[R, 0], [R / 2, H / 2], [-R / 2, H / 2], [-R, 0], [-R / 2, -H / 2], [R / 2, -H / 2]];
  return `M${p.map(([x, y]) => `${(cx + x).toFixed(2)},${(cy + y).toFixed(2)}`).join(" L")} Z`;
}
const HEXAGONOS = [hexagono(0, 0), hexagono(3 * R, 0), hexagono(0, H), hexagono(3 * R, H), hexagono(1.5 * R, H / 2)];

export function CapaPastaGerada({ className = "" }: { className?: string }) {
  return (
    <div
      className={`overflow-hidden ${className}`}
      aria-hidden="true"
      style={{ background: "linear-gradient(160deg, color-mix(in srgb, var(--accent) 72%, black) 0%, color-mix(in srgb, var(--accent) 34%, var(--bg-base)) 100%)" }}
    >
      <svg viewBox="0 0 100 133" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="capa-pasta-brilho" cx="50%" cy="39%" r="45%">
            <stop offset="0%" stopColor="white" stopOpacity="0.3" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          {/* Órbita: forte no meio, some nas duas pontas */}
          <linearGradient id="capa-pasta-orbita" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0.05" />
            <stop offset="50%" stopColor="white" stopOpacity="0.8" />
            <stop offset="100%" stopColor="white" stopOpacity="0.05" />
          </linearGradient>
          <pattern id="capa-pasta-hex" width={3 * R} height={H} patternUnits="userSpaceOnUse">
            {HEXAGONOS.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="white" strokeWidth="0.35" />
            ))}
          </pattern>
          {/* A textura só aparece perto do centro e some nas bordas */}
          <radialGradient id="capa-pasta-vinheta" cx="50%" cy="39%" r="62%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="capa-pasta-mascara">
            <rect width="100" height="133" fill="url(#capa-pasta-vinheta)" />
          </mask>
        </defs>

        <rect width="100" height="133" fill="url(#capa-pasta-hex)" opacity="0.16" mask="url(#capa-pasta-mascara)" />
        <rect width="100" height="133" fill="url(#capa-pasta-brilho)" />

        <g className="orbitas-capa">
          <g fill="none" strokeWidth="0.75" stroke="url(#capa-pasta-orbita)">
            {ORBITAS.map((graus) => (
              <ellipse key={graus} cx={CX} cy={CY} rx={RX} ry={RY} transform={`rotate(${graus} ${CX} ${CY})`} />
            ))}
          </g>
          {ELETRONS.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="4" fill="white" fillOpacity="0.16" />
              <circle cx={x} cy={y} r="1.9" fill="white" />
            </g>
          ))}
        </g>

        {/* Núcleo como no logo: anel branco, miolo na cor da marca e um halo */}
        <circle cx={CX} cy={CY} r="10" fill="white" fillOpacity="0.14" />
        <circle cx={CX} cy={CY} r="5.4" style={{ fill: "color-mix(in srgb, var(--accent) 60%, black)" }} stroke="white" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
