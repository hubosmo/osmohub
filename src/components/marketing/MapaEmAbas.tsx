"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Repeat } from "lucide-react";
import type { PassoDoMetodo } from "@/lib/brand";
import { DesenhoDoPasso } from "./DesenhoDoPasso";
import { EsferaBolha } from "./EsferaBolha";
import { ExemploDoPassoBotao } from "./ExemploDoPassoBotao";
import { ICONES_DOS_PASSOS } from "./icones-dos-passos";

const PASSO_MS = 5000;
const PAUSA_APOS_TOQUE_MS = 12000;

// «Así se estudia» no celular: as quatro bolhas em linha, ligadas pelo caminho, e embaixo só o desenho e o texto do passo
// escolhido (cabe numa tela, em vez de quatro passos empilhados). Avança sozinho enquanto a seção está à vista, com a
// barra enchendo; tocar numa bolha mostra o passo e espera mais. O desenho se anima a cada troca (.mapa-aba em globals.css)
export function MapaEmAbas({ passos, unidad, volta }: { passos: PassoDoMetodo[]; unidad: string; volta: string }) {
  const [ativo, setAtivo] = useState(0);
  const [tocado, setTocado] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const [vendo, setVendo] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const andando = naTela && !reduzir && !vendo;
  const duracao = tocado ? PAUSA_APOS_TOQUE_MS : PASSO_MS;

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => setNaTela(entrada.isIntersecting), { threshold: 0.35 });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (!andando) return;
    const espera = setTimeout(() => {
      setAtivo((i) => (i + 1) % passos.length);
      setTocado(false);
    }, duracao);
    return () => clearTimeout(espera);
  }, [ativo, andando, duracao, passos.length]);

  function escolher(i: number) {
    setAtivo(i);
    setTocado(true);
  }

  const atual = passos[ativo];
  const ultimo = passos.length - 1;

  return (
    <div ref={caixa} className="flex flex-col items-center gap-5">
      {/* Caminho: a linha passa pelo centro das bolhas e vai se preenchendo até o passo atual */}
      <div className="relative w-full max-w-xs">
        <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-1/2 h-0.5 -translate-y-1/2 rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 30%, transparent)" }} />
        <span aria-hidden="true" className="absolute left-[12.5%] top-1/2 h-0.5 -translate-y-1/2 rounded-full transition-[width] duration-500" style={{ width: `${(ativo / ultimo) * 75}%`, backgroundColor: "var(--accent)" }} />
        <ol className="relative grid grid-cols-4">
          {passos.map((passo, i) => (
            <li key={passo.id} className="flex justify-center">
              <button type="button" onClick={() => escolher(i)} aria-label={passo.acao} aria-current={i === ativo ? "step" : undefined} className="block cursor-pointer rounded-full p-1.5 transition-[scale]" style={{ scale: i === ativo ? "1.12" : "1" }}>
                <EsferaBolha icone={ICONES_DOS_PASSOS[passo.id]} estado={i === ativo ? "destaque" : "apagada"} />
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* key: o desenho nasce de novo a cada passo e a animação toca. Altura mínima do texto: nada pula entre passos */}
      <div className="flex w-full max-w-xs flex-col items-center gap-3 text-center">
        <ExemploDoPassoBotao key={atual.id} passo={atual} unidad={unidad} passos={passos} aoMudar={setVendo}>
          <DesenhoDoPasso passo={atual.id} className="mapa-aba mx-auto" />
        </ExemploDoPassoBotao>
        <div className="flex min-h-[5.25rem] flex-col gap-1">
          <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{atual.acao}</p>
          <p className="text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>{atual.texto}</p>
        </div>
        <span className="block h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 18%, transparent)" }}>
          {andando && <span key={`${ativo}-${tocado}`} className="atomo-tempo block h-full origin-left rounded-full" style={{ backgroundColor: "var(--accent)", animationDuration: `${duracao}ms` }} />}
        </span>
      </div>

      <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        <Repeat size={16} aria-hidden="true" style={{ color: "var(--accent)" }} />
        {volta}
      </p>
    </div>
  );
}
