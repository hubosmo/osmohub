"use client";

import { Volume2, VolumeX } from "lucide-react";
import { Dica } from "@/components/ui/Dica";
import { Button } from "@/components/ui/button";
import { useSom } from "@/hooks/useSom";

// conTexto: botão com o nome «Sonido» ao lado do ícone (barra utilitária do desktop)
export function SomToggle({ conTexto = false }: { conTexto?: boolean }) {
  const [ligado, alternar] = useSom();
  const Icone = ligado ? Volume2 : VolumeX;
  const etiqueta = ligado ? "Silenciar sonidos" : "Activar sonidos";

  if (conTexto) {
    return (
      <Dica texto={etiqueta}>
        <button
          type="button"
          onClick={alternar}
          aria-label={etiqueta}
          className="canto-pilula flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors hover:bg-bg-subtle"
          style={{ color: "var(--text-secondary)" }}
        >
          <Icone className="h-4 w-4" />
          Sonido
        </button>
      </Dica>
    );
  }

  return (
    <Button variant="ghost" size="icon" data-som="nenhum" onClick={alternar} aria-label={etiqueta}>
      <Icone className="h-5 w-5 text-text-secondary" />
    </Button>
  );
}
