"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { AvisoDeErro, CLASSE_ACAO_PRINCIPAL } from "@/components/layout/erro/AvisoDeErro";

export interface PropsDeFalha {
  error: unknown;
  retry: () => void;
}

// Usada pelos `error.tsx`: registra o erro e oferece tentar de novo
export function Fallo({ error, retry, sozinha }: PropsDeFalha & { sozinha?: boolean }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const codigo = error instanceof Error && "digest" in error ? String(error.digest) : undefined;

  return (
    <AvisoDeErro
      tipo="fallo"
      sozinha={sozinha}
      codigo={codigo}
      acao={<button type="button" onClick={() => retry()} className={CLASSE_ACAO_PRINCIPAL}><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Intentar de nuevo</button>}
    />
  );
}
