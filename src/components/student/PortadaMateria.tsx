import { createElement } from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  AtomIcon, BabyIcon, BoneIcon, BrainIcon, DnaIcon, FlaskIcon, HeartbeatIcon, MicroscopeIcon, PillIcon,
  QuestionIcon, ShieldPlusIcon, SigmaIcon, StethoscopeIcon, VirusIcon,
} from "@phosphor-icons/react/dist/ssr";
import { CapaReflexo } from "./CapaReflexo";
import { fonteCapa } from "./fonte-capa";
import { MARCA } from "@/lib/brand";

// Capa gerada pelo sistema para os questionários: cor e ícone da matéria, com as bolhas de O₂. Sem imagem.
// As animações respondem ao `group` do card que a contém.

// Primeiro trecho do nome (sem acento, minúsculo) que combinar define o ícone
const ICONES: [RegExp, Icon][] = [
  [/bioquim|quimica/, FlaskIcon],
  [/anatom/, BoneIcon],
  [/histolog|citolog|patolog/, MicroscopeIcon],
  [/fisiolog|cardio/, HeartbeatIcon],
  [/farmaco/, PillIcon],
  [/inmunolog|imunolog/, ShieldPlusIcon],
  [/microbio|parasito/, VirusIcon],
  [/embriolog|desarrollo/, BabyIcon],
  [/neuro|psico|mental/, BrainIcon],
  [/fisica/, AtomIcon],
  [/matemat|estadist/, SigmaIcon],
  [/semiolog|medicina|clinic|salud/, StethoscopeIcon],
  [/biolog|genetic/, DnaIcon],
];

export function iconeDaMateria(materia: string): Icon {
  const nome = materia.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return ICONES.find(([padrao]) => padrao.test(nome))?.[1] ?? QuestionIcon;
}

// Posição (%), tamanho (px) e atraso da subida (ms)
const BOLHAS = [[8, 12, 10, 0], [30, 8, 6, 90], [80, 8, 12, 160], [64, 76, 9, 40], [6, 68, 6, 220]];

// Preenche o elemento pai (que precisa de `relative overflow-hidden`)
export function PortadaMateria({ materia, cor = "var(--accent)", centrada = false }: { materia: string; cor?: string; centrada?: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(to top right, color-mix(in srgb, ${cor} 45%, black), ${cor})` }}>
      {BOLHAS.map(([x, y, lado, atraso]) => (
        <span
          key={`${x}-${y}`}
          className="absolute rounded-full border transition-transform duration-700 ease-out motion-safe:group-hover:-translate-y-3"
          style={{ left: `${x}%`, top: `${y}%`, width: lado, height: lado, transitionDelay: `${atraso}ms`, borderColor: "rgba(255,255,255,0.45)", backgroundColor: "rgba(255,255,255,0.12)" }}
        />
      ))}

      {/* O ícone mora dentro de uma bolha grande */}
      <span
        className={`absolute flex items-center justify-center rounded-full border transition-transform duration-500 ease-out motion-safe:group-hover:scale-110 ${
          centrada ? "left-1/2 top-[40%] h-12 w-12 -translate-x-1/2 -translate-y-1/2" : "bottom-5 right-5 h-24 w-24"
        }`}
        style={{ borderColor: "rgba(255,255,255,0.4)", backgroundColor: "rgba(255,255,255,0.14)" }}
      >
        {/* Brilho da bolha */}
        <span className="absolute left-[18%] top-[13%] h-[10%] w-[20%] -rotate-45 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.55)" }} />
        {/* createElement: o ícone é escolhido entre componentes já existentes, não criado no render */}
        {createElement(iconeDaMateria(materia), {
          className: `transition-transform duration-500 motion-safe:group-hover:-rotate-12 ${centrada ? "h-7 w-7" : "h-14 w-14"}`,
          style: { color: "white" },
          weight: "duotone",
        })}
      </span>

      <CapaReflexo />
    </div>
  );
}

// Selo «matéria / tipo», nas duas formas arredondadas das capas
export function SeloMateria({ materia, cor = "var(--accent)" }: { materia: string; cor?: string }) {
  return (
    <span className={`flex w-fit flex-col items-start text-base leading-tight ${MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold"}`}>
      <span className="relative z-10 -rotate-2 rounded-full px-3.5 py-1 lowercase" style={{ backgroundColor: "white", color: `color-mix(in srgb, ${cor} 60%, black)` }}>
        {materia}
      </span>
      <span className="-mt-1.5 ml-2 rounded-full px-3.5 pb-1 pt-2 text-sm uppercase text-white" style={{ backgroundColor: `color-mix(in srgb, ${cor} 35%, black)` }}>
        Cuestionario
      </span>
    </span>
  );
}
