"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Atom, Brain, Dna, HeartPulse, Microscope, Pill, type LucideIcon } from "lucide-react";
import type { NivelConquista } from "@/lib/conquistas";
import { NIVEIS } from "./niveis";

const CORES = ["var(--accent)", "var(--warning)", "var(--logo-texto)", "var(--success)"];

// Posições tiradas do índice (sem sorteio, para o desenho ser o mesmo a cada render)
const CONFETES = Array.from({ length: 56 }, (_, i) => {
  const angulo = (i / 56) * Math.PI * 2 + (i % 3) * 0.2;
  const alcance = 130 + ((i * 47) % 210);
  return { x: Math.cos(angulo) * alcance, y: Math.sin(angulo) * alcance * 0.8 - 40, giro: (i * 97) % 540, cor: CORES[i % CORES.length], atraso: 0.25 + (i % 5) * 0.03 };
});

const ESTRELAS = [
  { left: "16%", top: -34, tam: 18, atraso: 0 },
  { left: "27%", top: 18, tam: 11, atraso: 0.7 },
  { left: "70%", top: -46, tam: 14, atraso: 0.35 },
  { left: "80%", top: 4, tam: 20, atraso: 1.1 },
  { left: "63%", top: 46, tam: 9, atraso: 1.5 },
  { left: "33%", top: -52, tam: 10, atraso: 0.9 },
];

const ENFEITES: { Icone: LucideIcon; classe: string; tam: number; giro: number }[] = [
  { Icone: Dna, classe: "-left-2 top-6", tam: 74, giro: -20 },
  { Icone: Brain, classe: "right-3 top-12", tam: 58, giro: 12 },
  { Icone: Microscope, classe: "-left-3 top-1/2", tam: 60, giro: -8 },
  { Icone: HeartPulse, classe: "-right-3 top-1/2", tam: 68, giro: 10 },
  { Icone: Atom, classe: "left-3 bottom-3", tam: 50, giro: 18 },
  { Icone: Pill, classe: "right-4 bottom-4", tam: 42, giro: -25 },
];

// Fundo do painel: desenhos de ciência bem apagados, nas laterais
export function EnfeitesDeCiencia() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" style={{ color: "var(--accent)" }}>
      {ENFEITES.map(({ Icone, classe, tam, giro }) => (
        <Icone key={classe} className={`absolute opacity-[0.14] ${classe}`} style={{ width: tam, height: tam, rotate: `${giro}deg` }} strokeWidth={1.2} />
      ))}
    </div>
  );
}

// Atrás e em volta do troféu: raios girando, estrelas piscando e a explosão de confete
export function EfeitosDoTrofeu({ nivel }: { nivel: NivelConquista }) {
  const reduzido = useReducedMotion();
  // Os raios só aparecem a partir do segundo nível
  if (reduzido || nivel === "paso") return null;
  const forca = nivel === "hito" ? 48 : 28;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0">
      <motion.div
        className="absolute left-1/2 top-4 -ml-40 -mt-40 h-80 w-80 rounded-full"
        style={{
          background: `repeating-conic-gradient(color-mix(in srgb, ${NIVEIS[nivel].cor} ${forca}%, transparent) 0deg 7deg, transparent 7deg 24deg)`,
          maskImage: "radial-gradient(circle, black 10%, transparent 68%)",
          WebkitMaskImage: "radial-gradient(circle, black 10%, transparent 68%)",
        }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: 1, scale: 1, rotate: 360 }}
        transition={{ opacity: { duration: 0.5 }, scale: { duration: 0.6 }, rotate: { duration: 28, repeat: Infinity, ease: "linear" } }}
      />
    </div>
  );
}

// Quanto maior o nível, mais confete e mais estrelas
const INTENSIDADE: Record<NivelConquista, { confetes: number; estrelas: number }> = {
  paso: { confetes: 24, estrelas: 2 },
  dominio: { confetes: 40, estrelas: 4 },
  hito: { confetes: 56, estrelas: 6 },
};

export function ConfeteEBrilhos({ nivel }: { nivel: NivelConquista }) {
  const reduzido = useReducedMotion();
  if (reduzido) return null;
  const { confetes, estrelas } = INTENSIDADE[nivel];
  // Espalha os escolhidos pelo círculo todo, em vez de pegar só o primeiro quarto
  const lista = CONFETES.filter((_, i) => (i * confetes) % CONFETES.length < confetes);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0">
      {ESTRELAS.slice(0, estrelas).map((e) => (
        <motion.span
          key={e.left + e.top}
          className="absolute"
          style={{
            left: e.left, top: e.top, width: e.tam, height: e.tam, backgroundColor: "color-mix(in srgb, var(--warning) 60%, white)",
            clipPath: "polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)",
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0], rotate: [0, 90] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: 0.6 + e.atraso }}
        />
      ))}
      {lista.map((c, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-4 rounded-sm"
          style={{ width: i % 2 ? 6 : 8, height: i % 2 ? 12 : 8, backgroundColor: c.cor }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
          // Estoura para fora e depois cai, sumindo
          animate={{ x: [0, c.x, c.x * 1.1], y: [0, c.y, c.y + 190], opacity: [1, 1, 0], rotate: c.giro }}
          transition={{ duration: 2.3, delay: c.atraso, times: [0, 0.35, 1], ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
