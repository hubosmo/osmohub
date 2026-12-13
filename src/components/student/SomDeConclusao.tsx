"use client";

import { useEffect, useRef } from "react";
import { tocarSom } from "@/lib/sons";
import type { StatusTopico } from "@/lib/progresso";

// Toca quando o tema passa a "completa" com o aluno na página (vídeo assistido ou artigo lido). Abrir um tema já
// concluído não toca nada. Usar com key={topicoId}.
export function SomDeConclusao({ status }: { status: StatusTopico | null }) {
  const anterior = useRef(status);

  useEffect(() => {
    if (anterior.current !== "completa" && status === "completa") tocarSom("concluido");
    anterior.current = status;
  }, [status]);

  return null;
}
