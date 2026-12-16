"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pointer, Volume2 } from "lucide-react";
import dynamic from "next/dynamic";
import type { ExemploDoPasso } from "@/lib/brand";

// O leitor de artigo só baixa quando alguém abre a aba
const ArtigoDoExemplo = dynamic(() => import("./ArtigoDoExemplo").then((m) => m.ArtigoDoExemplo), { ssr: false });

const CuestionarioDoExemplo = dynamic(() => import("./CuestionarioDoExemplo").then((m) => m.CuestionarioDoExemplo), { ssr: false });

const PRINCIPAL = { color: "var(--text-primary)" };
const SECUNDARIO = { color: "var(--text-secondary)" };

function Video({ src }: { src: string }) {
  // Começa sem som (o navegador só deixa tocar sozinho assim); o botão por cima liga o áudio sem procurar o controle
  const video = useRef<HTMLVideoElement>(null);
  const [mudo, setMudo] = useState(true);
  return (
    <div className="relative">
      <video ref={video} src={src} controls autoPlay muted loop playsInline onVolumeChange={(e) => setMudo(e.currentTarget.muted)} className="aspect-video w-full rounded-xl" style={{ backgroundColor: "var(--bg-elevated)" }} />
      {mudo && (
        <button type="button" onClick={() => { if (video.current) video.current.muted = false; }} className="absolute bottom-14 right-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white sm:right-3 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm" style={{ backgroundColor: "var(--accent)" }}>
          <Volume2 size={16} aria-hidden="true" /> Activar sonido
        </button>
      )}
    </div>
  );
}

type Ficha = { pontos: { nome: string; funcao: string }[]; ativo: number | null; onMudar: (i: number) => void; cor: string };

// O que se lê sobre o ponto tocado, na cor da matéria, com setas para percorrer todos. Antes do primeiro toque é o
// convite; a altura mínima é a mesma nos dois casos, para a imagem não mudar de tamanho
function FichaDoPonto({ pontos, ativo, onMudar, cor }: Ficha) {
  const ponto = ativo === null ? null : pontos[ativo];
  const seta = "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-110";
  const ir = (passo: number) => onMudar(ativo === null ? 0 : (ativo + passo + pontos.length) % pontos.length);
  return (
    <div className="flex min-h-[4.75rem] items-center gap-2 rounded-2xl border p-2 sm:gap-3 sm:px-3" style={{ borderColor: `color-mix(in srgb, ${cor} 45%, transparent)`, backgroundColor: `color-mix(in srgb, ${cor} 10%, var(--bg-surface))` }}>
      <button type="button" onClick={() => ir(ativo === null ? 0 : -1)} aria-label="Parte anterior" className={seta} style={{ borderColor: "var(--border)", ...PRINCIPAL }}><ChevronLeft size={16} /></button>
      <div key={ativo ?? "convite"} aria-live="polite" className="entra flex min-w-0 flex-1 items-center gap-3 text-left">
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/60 text-sm font-bold text-white" style={{ background: `linear-gradient(to top right, color-mix(in srgb, ${cor} 55%, black), ${cor})` }}>
          {ativo === null ? <Pointer size={18} /> : ativo + 1}
        </span>
        <p className="min-w-0 text-xs leading-snug sm:text-sm" style={SECUNDARIO}>
          {ponto
            ? <><strong className="block text-sm sm:text-base" style={PRINCIPAL}>{ponto.nome}</strong>{ponto.funcao}</>
            : <><strong className="block text-sm sm:text-base" style={PRINCIPAL}>Explorá la imagen</strong>Tocá un número para ver cada parte.</>}
        </p>
      </div>
      <button type="button" onClick={() => ir(1)} aria-label="Parte siguiente" className={seta} style={{ borderColor: "var(--border)", ...PRINCIPAL }}><ChevronRight size={16} /></button>
    </div>
  );
}

// A imagem com os pontos que o visitante toca. `x` e `y` em pixels da imagem. A caixa dos pontos tem sempre a
// proporção da imagem e cabe no espaço da aba (unidades cq), para eles não saírem do lugar
function Atlas({ imagem, largura, altura, pontos, cor = "var(--accent)" }: Extract<ExemploDoPasso, { tipo: "atlas" }>) {
  const [ativo, setAtivo] = useState<number | null>(null);
  return (
    <div data-preenche className="flex h-full min-h-0 w-full flex-col gap-2">
      <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">
        <div className="relative" style={{ width: `min(100cqw, 100cqh * ${largura / altura})`, aspectRatio: `${largura} / ${altura}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- arquivo pequeno e já otimizado em public/ */}
          <img src={imagem} alt="Célula con sus organelas" className="h-full w-full" />
          {pontos.map((ponto, i) => (
            <button key={ponto.nome} type="button" onClick={() => setAtivo(i)} aria-label={ponto.nome} aria-pressed={ativo === i} className={`absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 border-white text-[11px] font-bold text-white shadow-md transition-transform sm:h-7 sm:w-7 sm:text-xs ${ativo === i ? "scale-125" : "hover:scale-110"}`} style={{ left: `${(ponto.x / largura) * 100}%`, top: `${(ponto.y / altura) * 100}%`, backgroundColor: ativo === i ? "var(--accent)" : "color-mix(in srgb, var(--accent) 80%, black)" }}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <FichaDoPonto pontos={pontos} ativo={ativo} onMudar={setAtivo} cor={cor} />
    </div>
  );
}

export function ConteudoDoExemplo({ exemplo }: { exemplo: ExemploDoPasso }) {
  switch (exemplo.tipo) {
    case "video": return <Video {...exemplo} />;
    case "articulo": return <ArtigoDoExemplo materia={exemplo.materia} cor={exemplo.cor ?? "var(--accent)"} />;
    case "atlas": return <Atlas {...exemplo} />;
    case "cuestionario": return <CuestionarioDoExemplo {...exemplo} />;
  }
}
