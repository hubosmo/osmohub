"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { BookOpen, ClipboardCheck, Images, PlayCircle } from "lucide-react";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { PassoDoMetodo } from "@/lib/brand";
import { EsferaBolha } from "./EsferaBolha";
import { MolduraDoCelular } from "./MolduraDoCelular";

const ICONES: Record<PassoDoMetodo["id"], typeof PlayCircle> = { video: PlayCircle, articulo: BookOpen, atlas: Images, cuestionario: ClipboardCheck };

const PASSO_MS = 5000;
const PAUSA_APOS_TOQUE_MS = 12000;

// Os passos e a tela de cada um num celular desenhado. No computador, lista à esquerda e moldura ao lado; no celular,
// as bolhas em linha com o texto só do passo atual, para texto e tela caberem juntos. Avançam sozinhos quando a
// seção está à vista, com a barra enchendo; tocar num passo mostra o dele e espera mais
export function PassosDoMetodo({ passos, titulo }: { passos: PassoDoMetodo[]; titulo: ReactNode }) {
  const [ativo, setAtivo] = useState(0);
  const [tocado, setTocado] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const isMobile = useIsMobile();
  const andando = naTela && !reduzir;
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
  const moldura = <MolduraDoCelular captura={atual.captura} descricao={atual.acao} icone={ICONES[atual.id]} />;
  const barra = (
    <span className="mt-1 block h-1 overflow-hidden rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 18%, transparent)" }}>
      {andando && (
        <span key={`${ativo}-${tocado}`} className="atomo-tempo block h-full origin-left rounded-full" style={{ backgroundColor: "var(--accent)", animationDuration: `${duracao}ms` }} />
      )}
    </span>
  );

  if (isMobile) {
    return (
      <div ref={caixa} className="flex flex-col items-center gap-4">
        {titulo}
        <ol className="flex w-full max-w-xs justify-between">
          {passos.map((passo, i) => (
            <li key={passo.id}>
              <button type="button" onClick={() => escolher(i)} aria-label={passo.acao} aria-current={i === ativo ? "step" : undefined} className="block cursor-pointer rounded-full p-1.5 transition-[scale]" style={{ scale: i === ativo ? "1.12" : "1" }}>
                <EsferaBolha icone={ICONES[passo.id]} estado={i === ativo ? "destaque" : "apagada"} />
              </button>
            </li>
          ))}
        </ol>
        {/* Altura mínima: a moldura não pula quando o texto de um passo tem menos linhas */}
        <div className="flex w-full max-w-xs flex-col gap-1 text-center">
          <div className="flex min-h-[5.25rem] flex-col gap-1">
            <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{atual.acao}</p>
            <p className="text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>{atual.texto}</p>
          </div>
          {barra}
        </div>
        {moldura}
      </div>
    );
  }

  return (
    <div ref={caixa} className="grid grid-cols-[1fr_auto] items-center gap-x-16 gap-y-8">
      <div className="col-start-1 row-start-1 self-end">{titulo}</div>
      <div className="col-start-2 row-span-2 row-start-1">{moldura}</div>
      <ol className="col-start-1 row-start-2 flex w-full max-w-md flex-col gap-2 self-start">
        {passos.map((passo, i) => {
          const escolhido = i === ativo;
          return (
            <li key={passo.id}>
              <button type="button" onClick={() => escolher(i)} aria-current={escolhido ? "step" : undefined} className="flex w-full cursor-pointer items-start gap-4 rounded-2xl p-3 text-left transition-opacity" style={{ opacity: escolhido ? 1 : 0.6 }}>
                <span className="shrink-0"><EsferaBolha icone={ICONES[passo.id]} /></span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{passo.acao}</span>
                  <span className="text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>{passo.texto}</span>
                  {/* Invisível nos outros: a lista não muda de altura quando o passo troca */}
                  <span className={escolhido ? "" : "invisible"}>{escolhido ? barra : <span className="mt-1 block h-1" />}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
