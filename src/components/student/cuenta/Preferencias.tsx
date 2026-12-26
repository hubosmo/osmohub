"use client";

import { Moon, Volume2, type LucideIcon } from "lucide-react";
import { ConteudoDaLinha, COR_LINHA, LINHA } from "@/components/student/cuenta/Linha";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSom } from "@/hooks/useSom";

function Chave({ icone, rotulo, ligada, alternar, som }: { icone: LucideIcon; rotulo: string; ligada: boolean; alternar: () => void; som?: string }) {
  const trilho = (
    <span className="flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors" style={{ backgroundColor: ligada ? "var(--accent)" : "var(--border)" }} aria-hidden="true">
      <span className={`h-4 w-4 rounded-full bg-white transition-transform ${ligada ? "translate-x-4" : ""}`} />
    </span>
  );
  return (
    <button type="button" role="switch" aria-checked={ligada} data-som={som} onClick={alternar} className={LINHA} style={COR_LINHA}>
      <ConteudoDaLinha icone={icone} fim={trilho}>{rotulo}</ConteudoDaLinha>
    </button>
  );
}

export function Preferencias() {
  const { theme, toggleTheme } = useTheme();
  const [sonido, alternarSonido] = useSom();
  return (
    <>
      <Chave icone={Moon} rotulo="Modo oscuro" ligada={theme === "dark"} alternar={toggleTheme} />
      <Chave icone={Volume2} rotulo="Sonidos" ligada={sonido} alternar={alternarSonido} som="nenhum" />
    </>
  );
}
