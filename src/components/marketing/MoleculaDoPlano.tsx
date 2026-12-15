// Um átomo de oxigênio por matéria no carrinho; a cada par eles se juntam num O₂ e soltam bolhinhas
const ESTOURO = [[-40, -14], [-24, -30], [0, -34], [26, -28], [42, -10], [-38, 16], [38, 18], [6, 30]];
const MAXIMO_DE_PARES = 3;

function Atomo() {
  return (
    <span className="relative flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-white/60 text-lg font-bold text-white" style={{ background: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 45%, black), var(--accent) 65%, color-mix(in srgb, var(--accent) 75%, white))" }}>
      <span className="absolute left-[18%] top-[13%] h-1.5 w-2.5 -rotate-45 rounded-full bg-white/55" />
      O
    </span>
  );
}

// Lugar esperando um átomo
function Vaga() {
  return <span className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-dashed text-base" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>+</span>;
}

function Par() {
  return (
    <span className="relative flex items-end">
      <span className="funde-atomo flex [--de:-18px]"><Atomo /></span>
      <span className="funde-atomo -ml-2 flex md:-ml-3 [--de:18px]"><Atomo /></span>
      <span className="surge-no-apice text-sm font-bold" style={{ color: "var(--accent)" }}>2</span>
      {ESTOURO.map(([x, y]) => (
        <span key={`${x}-${y}`} className="bolha-estouro pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 rounded-full border border-white/50" style={{ backgroundColor: "var(--accent)", animationDelay: "1.1s", "--x": `${x}px`, "--y": `${y}px` } as React.CSSProperties} />
      ))}
    </span>
  );
}

export function MoleculaDoPlano({ quantas }: { quantas: number }) {
  const pares = Math.floor(quantas / 2);
  const sozinho = quantas % 2 === 1;

  return (
    <div aria-hidden="true" className="flex min-h-8 md:min-h-12 flex-wrap items-center justify-center gap-2">
      {/* key pela posição: só o par que acaba de se formar estoura */}
      {Array.from({ length: Math.min(pares, MAXIMO_DE_PARES) }, (_, i) => <Par key={i} />)}
      {pares > MAXIMO_DE_PARES && <span className="text-sm font-bold" style={{ color: "var(--accent)" }}>+{pares - MAXIMO_DE_PARES}</span>}
      {(sozinho || quantas === 0) && (
        <span className="flex items-center gap-1.5">
          {sozinho ? <Atomo /> : <Vaga />}
          <Vaga />
        </span>
      )}
    </div>
  );
}
