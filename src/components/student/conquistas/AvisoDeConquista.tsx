"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import type { Conquista } from "@/lib/conquistas";
import { NIVEIS } from "./niveis";
import { SeloDeConquista } from "./SeloDeConquista";

const DURACAO_MS = 6000;

// Faíscas que saltam da medalha quando o aviso chega
const FAISCAS = Array.from({ length: 12 }, (_, i) => {
  const angulo = (i / 12) * Math.PI * 2;
  const alcance = 34 + (i % 3) * 12;
  return { x: Math.cos(angulo) * alcance, y: Math.sin(angulo) * alcance, lado: 5 + (i % 3) * 2 };
});

// Conquista comum: uma faixa de jogo no canto, com a medalha saltando para fora. Não bloqueia a tela e some sozinha.
export function AvisoDeConquista({ conquista, onFechar }: { conquista: Conquista; onFechar: () => void }) {
  const reduzido = useReducedMotion();
  const v = NIVEIS[conquista.nivel];

  useEffect(() => {
    const t = setTimeout(onFechar, DURACAO_MS);
    return () => clearTimeout(t);
  }, [onFechar]);

  return (
    <motion.div
      role="status"
      className="fixed bottom-5 left-8 right-4 z-[60] sm:left-auto sm:right-5 sm:w-[22rem]"
      initial={reduzido ? { opacity: 0 } : { opacity: 0, x: 120, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
    >
      <div
        className="relative overflow-hidden rounded-2xl py-3 pl-12 pr-9"
        style={{
          border: `1.5px solid ${v.cor}`,
          background: `linear-gradient(100deg, color-mix(in srgb, ${v.cor} 24%, var(--bg-surface)), var(--bg-surface) 75%)`,
          boxShadow: `0 0 26px color-mix(in srgb, ${v.cor} 45%, transparent)`,
        }}
      >
        <p className="text-[10px] font-extrabold uppercase tracking-widest" style={{ color: `color-mix(in srgb, ${v.cor} 65%, var(--text-primary))` }}>
          ¡Logro desbloqueado! · {v.rotulo}
        </p>
        <p className="text-base font-extrabold leading-tight" style={{ color: "var(--text-primary)" }}>{conquista.titulo}</p>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{conquista.descricao}</p>

        {/* Reflexo que atravessa a faixa */}
        {!reduzido && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-16 -skew-x-12"
            style={{ background: "linear-gradient(90deg, transparent, color-mix(in srgb, white 28%, transparent), transparent)" }}
            initial={{ x: -100 }}
            animate={{ x: 460 }}
            transition={{ duration: 0.9, delay: 0.55, repeat: 1, repeatDelay: 1.8, ease: "easeInOut" }}
          />
        )}
        {/* Tempo que falta para o aviso sumir */}
        <motion.span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 w-full origin-left"
          style={{ backgroundColor: v.cor }}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: DURACAO_MS / 1000, ease: "linear" }}
        />
      </div>

      <button type="button" onClick={onFechar} aria-label="Cerrar" className="absolute right-3 top-3 cursor-pointer" style={{ color: "var(--text-muted)" }}>
        <X className="h-4 w-4" />
      </button>

      <span className="absolute -left-6 top-1/2 flex -translate-y-1/2 items-center justify-center">
        {!reduzido &&
          FAISCAS.map((f, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute rounded-full"
              style={{ width: f.lado, height: f.lado, backgroundColor: i % 2 ? v.cor : "var(--accent)" }}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ x: f.x, y: f.y, opacity: [0, 1, 0], scale: [1, 1, 0.3] }}
              transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
            />
          ))}
        <SeloDeConquista icone={conquista.icone} nivel={conquista.nivel} tamanho={62} atraso={0.15} />
      </span>
    </motion.div>
  );
}
