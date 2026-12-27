"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Trophy, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { LoadingButton } from "@/components/ui/LoadingButton";
import type { Conquista } from "@/lib/conquistas";
import { BolhasSubindo } from "../QuizResultadoVisual";
import { ConfeteEBrilhos, EfeitosDoTrofeu, EnfeitesDeCiencia } from "./EfeitosDeVitoria";
import { SeloDeConquista } from "./SeloDeConquista";
import { TrofeuAnimado } from "./TrofeuAnimado";
import { NIVEIS, emOrdemDeNivel, maiorNivel } from "./niveis";

// Quando a primeira linha entra e o intervalo entre elas
const PRIMEIRA_S = 0.75;
const PASSO_S = 0.18;
// Mais que isto não cabe na tela de um celular sem rolagem: o resto vai para a tela seguinte
const POR_TELA = 4;

// Tela de vitória: um marco, ou várias conquistas que saíram juntas
export function PopupDeConquista({ conquistas, onFechar }: { conquistas: Conquista[]; onFechar: () => void }) {
  const aberto = conquistas.length > 0;
  const reduzido = useReducedMotion();
  const [tela, setTela] = useState(0);

  // Do nível mais simples ao mais alto, para o troféu evoluir de uma tela para a outra
  const ordenadas = emOrdemDeNivel(conquistas);
  const telas = Math.ceil(ordenadas.length / POR_TELA);
  const visiveis = ordenadas.slice(tela * POR_TELA, (tela + 1) * POR_TELA);
  const restantes = Math.max(ordenadas.length - (tela + 1) * POR_TELA, 0);
  const varias = visiveis.length > 1;
  const nivel = maiorNivel(visiveis);

  function fechar() {
    setTela(0);
    onFechar();
  }

  // Botão, toque no fundo e Esc passam para a próxima tela antes de fechar; só o X fecha tudo de uma vez
  function avancar() {
    if (restantes > 0) setTela(tela + 1);
    else fechar();
  }

  return (
    <>
      <Modal
        open={aberto}
        onClose={avancar}
        label="Logros desbloqueados"
        maxWidth="max-w-md"
        zIndex={60}
        blurBackdrop
        corDoFundo="rgba(0,0,0,0.75)"
        // A rolagem da tela inteira só existe em telas muito baixas (celular deitado)
        containerClassName="items-start pt-20 [@media(max-height:600px)]:overflow-y-auto"
        panelClassName="relative my-auto !rounded-3xl"
        panelStyle={{
          border: "1px solid var(--accent)",
          boxShadow: "0 0 50px color-mix(in srgb, var(--accent) 45%, transparent), inset 0 0 40px color-mix(in srgb, var(--accent) 12%, transparent)",
        }}
      >
        <EnfeitesDeCiencia />
        <EfeitosDoTrofeu key={`raios-${tela}`} nivel={nivel} />

        <button type="button" onClick={fechar} aria-label="Cerrar" className="absolute right-4 top-4 z-10 cursor-pointer" style={{ color: "var(--text-muted)" }}>
          <X className="h-5 w-5" />
        </button>

        {/* A chave refaz a entrada do troféu e das linhas a cada tela */}
        <div key={tela} className="relative px-4 pb-5 text-center sm:px-7 sm:pb-6">
          {/* O troféu sai para fora do topo do painel */}
          <div className="-mt-16 flex justify-center sm:-mt-20">
            <TrofeuAnimado nivel={nivel} />
          </div>

          <motion.h2
            className="mt-2 text-2xl font-extrabold leading-tight sm:text-[1.7rem]"
            style={{ color: "var(--text-primary)" }}
            initial={reduzido ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.4 }}
          >
            {varias ? "¡Logros " : "¡Logro "}
            <span style={{ color: "var(--accent)" }}>{varias ? "desbloqueados!" : "desbloqueado!"}</span>
          </motion.h2>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>{NIVEIS[nivel].frase}</p>

          <ul className="mt-3 space-y-2 text-left sm:mt-4">
            {visiveis.map((c, i) => {
              const atraso = PRIMEIRA_S + Math.min(i, 6) * PASSO_S;
              const v = NIVEIS[c.nivel];
              return (
                <motion.li
                  key={c.chave}
                  className="flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 sm:gap-3 sm:p-2.5"
                  style={{ border: `1px solid color-mix(in srgb, ${v.cor} 55%, var(--border))`, background: `linear-gradient(100deg, color-mix(in srgb, ${v.cor} 20%, var(--bg-surface)), var(--bg-surface) 70%)` }}
                  initial={reduzido ? false : { x: -60, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20, delay: atraso }}
                >
                  <SeloDeConquista icone={c.icone} nivel={c.nivel} tamanho={36} atraso={atraso + 0.1} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-widest" style={{ color: `color-mix(in srgb, ${v.cor} 65%, var(--text-primary))` }}>{v.rotulo}</span>
                    <span className="block text-sm font-bold" style={{ color: "var(--text-primary)" }}>{c.titulo}</span>
                    {/* No celular, com várias, fica só o título para tudo caber */}
                    <span className={`text-xs sm:block ${visiveis.length > 2 ? "hidden" : "block"}`} style={{ color: "var(--text-secondary)" }}>{c.descricao}</span>
                  </span>
                  <motion.span
                    aria-hidden="true"
                    className="hidden h-6 w-6 shrink-0 sm:inline-flex items-center justify-center rounded-full"
                    style={{ backgroundColor: v.cor, color: "color-mix(in srgb, " + v.escura + " 50%, black)" }}
                    initial={reduzido ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 12, delay: atraso + 0.35 }}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </motion.span>
                </motion.li>
              );
            })}
          </ul>

          <motion.div
            className="mx-auto mb-1.5 mt-4 w-4/5 rounded-full sm:mt-5"
            animate={reduzido ? undefined : { boxShadow: ["0 0 8px color-mix(in srgb, var(--accent) 30%, transparent)", "0 0 28px color-mix(in srgb, var(--accent) 85%, transparent)", "0 0 8px color-mix(in srgb, var(--accent) 30%, transparent)"] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <LoadingButton onClick={avancar} className="btn-jogo flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-base font-extrabold">
              <Trophy className="h-5 w-5" aria-hidden="true" /> {restantes > 0 ? `Ver ${restantes} más` : "¡Genial!"}
            </LoadingButton>
          </motion.div>

          {telas > 1 && (
            <p className="mt-3 text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>{tela + 1} de {telas}</p>
          )}
        </div>

        <ConfeteEBrilhos key={`confete-${tela}`} nivel={nivel} />
      </Modal>
      {aberto && <BolhasSubindo />}
    </>
  );
}
