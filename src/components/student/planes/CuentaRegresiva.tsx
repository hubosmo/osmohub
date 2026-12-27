"use client";

import { useEffect, useState } from "react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { AVISO_FINAL_SEG, DIAS_DE_PRUEBA, SEGUNDOS_DE_PRUEBA } from "@/lib/prueba";

const dois = (n: number) => String(n).padStart(2, "0");

// O tempo que resta da prova, segundo a segundo. Só anda com a aba à vista, como a contagem do servidor
export function CuentaRegresiva({ inicial }: { inicial: number }) {
  const [restante, setRestante] = useState(inicial);

  useEffect(() => {
    const relogio = setInterval(() => {
      if (document.visibilityState === "visible") setRestante((r) => Math.max(r - 1, 0));
    }, 1000);
    return () => clearInterval(relogio);
  }, []);

  const noFim = restante <= AVISO_FINAL_SEG;
  const parte = Math.min((restante / SEGUNDOS_DE_PRUEBA) * 100, 100);

  return (
    <div className="entra flex items-center gap-4 rounded-2xl border p-4" style={{ ...VIDRO_FOSCO, borderColor: "color-mix(in srgb, var(--accent) 55%, var(--border))" }}>
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="3" stroke="var(--bg-elevated)" />
          <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="3" strokeLinecap="round" stroke="var(--accent)" strokeDasharray={`${parte} 100`} className="anel-enche transition-[stroke-dasharray] duration-1000 ease-linear" />
        </svg>
        <span role="timer" className={`absolute inset-0 flex items-center justify-center text-lg font-extrabold tabular-nums ${noFim ? "text-[var(--accent)] motion-safe:animate-pulse" : "text-[var(--text-primary)]"}`}>
          {dois(Math.floor(restante / 60))}:{dois(restante % 60)}
        </span>
      </div>
      <div>
        <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Estás en tu prueba gratuita</p>
        <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Ese es el tiempo de estudio que te queda. La prueba vale {DIAS_DE_PRUEBA} días y no incluye el PDF.
        </p>
      </div>
    </div>
  );
}
