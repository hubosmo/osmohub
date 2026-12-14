import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA } from "@/lib/brand";

export type Elemento = { numero: number; simbolo: string; nome: string; massa: string };

const FACE = "absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-white/60 text-white [backface-visibility:hidden]";
const FUNDO = "linear-gradient(to top right, color-mix(in srgb, var(--accent) 45%, black), var(--accent) 65%, color-mix(in srgb, var(--accent) 75%, white))";

// Um quadro da tabela periódica que chega virando, como uma carta (.carta-vira em globals.css)
export function CartaoDoElemento({ elemento }: { elemento: Elemento }) {
  const letra = MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold";

  return (
    <span role="img" aria-label={`${elemento.nome}, número atómico ${elemento.numero}`} className="block h-32 w-28 shrink-0 [perspective:600px]">
      <span aria-hidden="true" className="carta-vira relative block h-full w-full [transform-style:preserve-3d]">
        <span className={FACE} style={{ background: FUNDO, boxShadow: "0 0 28px color-mix(in srgb, var(--accent) 60%, transparent)" }}>
          <span className="absolute left-2.5 top-1.5 text-sm font-bold">{elemento.numero}</span>
          {/* Fonte do sistema: na das capas o «O» parece um zero */}
          <span className="text-6xl font-bold leading-none">{elemento.simbolo}</span>
          <span className="mt-1 text-xs font-semibold">{elemento.nome}</span>
          <span className="text-[10px] opacity-75">{elemento.massa}</span>
        </span>
        {/* Verso, visto só durante a virada */}
        <span className={`${FACE} [transform:rotateY(180deg)]`} style={{ background: FUNDO }}>
          <span className={`${letra} text-4xl`}>?</span>
        </span>
      </span>
    </span>
  );
}
