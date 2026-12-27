"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { marcarConquistasVistas, revisarConquistas } from "@/lib/actions/conquistas";
import { EVENTO_PROGRESSO, assinarOcupado, estaOcupado } from "@/lib/conquistas-cliente";
import type { Conquista } from "@/lib/conquistas";
import { tocarSomQuandoPuder } from "@/lib/sons";
import { AvisoDeConquista } from "./AvisoDeConquista";
import { PopupDeConquista } from "./PopupDeConquista";

// Espera antes de conferir: deixa a tela assentar (e o som de «tema completo» terminar)
const ESPERA_MS = 1500;

// Fica no layout do aluno. Confere as conquistas ao abrir a plataforma e a cada progresso gravado, e comemora quando
// não há vídeo tocando nem cuestionario em andamento (ADR 0048).
export function Celebrador() {
  const [fila, setFila] = useState<Conquista[]>([]);
  const ocupado = useSyncExternalStore(assinarOcupado, estaOcupado, () => false);
  const foraDoPainel = usePathname() !== "/dashboard";

  useEffect(() => {
    let relogio: ReturnType<typeof setTimeout>;
    const agendar = () => {
      clearTimeout(relogio);
      relogio = setTimeout(() => {
        void revisarConquistas(foraDoPainel).then(setFila).catch(() => {});
      }, ESPERA_MS);
    };
    agendar();
    window.addEventListener(EVENTO_PROGRESSO, agendar);
    return () => {
      clearTimeout(relogio);
      window.removeEventListener(EVENTO_PROGRESSO, agendar);
    };
  }, [foraDoPainel]);

  const visiveis = ocupado ? [] : fila;
  const grande = visiveis.length > 1 || visiveis[0]?.marco === true;
  const chaves = visiveis.map((c) => c.chave).join("|");

  useEffect(() => {
    if (!chaves) return;
    return tocarSomQuandoPuder(grande ? "vitoria" : "logro");
  }, [chaves, grande]);

  const fechar = useCallback(() => {
    setFila([]);
    if (chaves) void marcarConquistasVistas(chaves.split("|")).catch(() => {});
  }, [chaves]);

  return (
    <>
      <AnimatePresence>
        {!grande && visiveis[0] && <AvisoDeConquista key={visiveis[0].chave} conquista={visiveis[0]} onFechar={fechar} />}
      </AnimatePresence>
      <PopupDeConquista conquistas={grande ? visiveis : []} onFechar={fechar} />
    </>
  );
}
