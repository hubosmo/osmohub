"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { STANDARD } from "@/lib/motion";

// Quando o conteúdo cresce ou encolhe (abrir, recolher, trocar de vista), a altura acompanha em vez de saltar
export function AlturaSuave({ children }: { children: ReactNode }) {
  const dentro = useRef<HTMLDivElement>(null);
  const [altura, setAltura] = useState<number | "auto">("auto");
  const semMovimento = useReducedMotion();

  useEffect(() => {
    const el = dentro.current;
    if (!el) return;
    const observador = new ResizeObserver(() => setAltura(el.offsetHeight));
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <motion.div initial={false} animate={{ height: altura }} transition={semMovimento ? { duration: 0 } : STANDARD} className="shrink-0 overflow-hidden">
      <div ref={dentro} className="flow-root">{children}</div>
    </motion.div>
  );
}
