import { Check } from "lucide-react";
import { cascata } from "@/lib/motion";
import { AnelProgresso } from "./AnelProgresso";

// Marca de concluído: círculo verde com ✓. Verde, porque a cor da área já indica a selecionada
export function CheckConcluido({ tamanho = 16 }: { tamanho?: number }) {
  return (
    <span
      className="selo-salta inline-flex shrink-0 items-center justify-center rounded-full text-white"
      style={{ width: tamanho, height: tamanho, backgroundColor: "var(--success)" }}
    >
      <Check style={{ width: tamanho * 0.65, height: tamanho * 0.65 }} strokeWidth={3.5} aria-hidden="true" />
      <span className="sr-only">Completada</span>
    </span>
  );
}

type Props = {
  completos: number;
  total: number;
  // Alguma área ainda sem temas: 100 % vale só para o que já foi publicado
  temAreaVazia: boolean;
  cor: string;
};

// Conclusão geral da UP, ao lado do título
export function ProgressoUP({ completos, total, temAreaVazia, cor }: Props) {
  if (total === 0) return null;

  if (completos === total && !temAreaVazia) {
    return (
      <span
        className="entra flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold"
        style={{ borderColor: "var(--success)", color: "var(--success)", ...cascata(2) }}
      >
        <CheckConcluido />
        UP completada
      </span>
    );
  }

  // Arredonda para baixo: só mostra 100 % quando está tudo concluído
  const porcento = Math.floor((completos / total) * 100);

  return (
    <div className="entra flex shrink-0 items-center gap-3" style={cascata(2)}>
      <AnelProgresso completos={completos} total={total} cor={cor} tamanho={44} />
      <div className="leading-tight">
        <p className="text-base font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{porcento} %</p>
        <p className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
          {porcento === 100 ? "de lo disponible" : `${completos} de ${total} tema${total !== 1 ? "s" : ""}`}
        </p>
      </div>
    </div>
  );
}
