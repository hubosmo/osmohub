"use client";

import { useRef, useState } from "react";
import { Check, Volume2, X } from "lucide-react";
import type { ExemploDoPasso } from "@/lib/brand";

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

function Articulo({ titulo, paragrafos, destaque, tabela }: Extract<ExemploDoPasso, { tipo: "articulo" }>) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 text-sm leading-relaxed">
      <h4 className="text-lg font-bold" style={PRINCIPAL}>{titulo}</h4>
      <p style={SECUNDARIO}>
        <mark className="rounded px-1" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 30%, transparent)", color: "var(--text-primary)" }}>{destaque}</mark>
      </p>
      {paragrafos.map((p) => <p key={p} style={SECUNDARIO}>{p}</p>)}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-left text-sm">
          <thead style={{ backgroundColor: "var(--bg-elevated)" }}>
            <tr>{tabela.cabecalho.map((c) => <th key={c} className="px-3 py-2 font-semibold" style={PRINCIPAL}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {tabela.linhas.map((linha) => (
              <tr key={linha[0]} className="border-t border-[var(--border)]">
                {linha.map((celula) => <td key={celula} className="px-3 py-2" style={SECUNDARIO}>{celula}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Esquema do corte de um vaso sanguíneo (luz e as três túnicas), só em traços, com os pontos que o visitante toca. Coordenadas no viewBox 320 x 200
function Atlas({ pontos }: Extract<ExemploDoPasso, { tipo: "atlas" }>) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const traco = { stroke: "var(--text-muted)", strokeWidth: 2 };
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="relative">
        <svg viewBox="0 0 320 200" aria-hidden="true" className="w-full">
          <circle cx="160" cy="100" r="92" style={{ ...traco, fill: "var(--text-muted)", fillOpacity: 0.12 }} />
          <circle cx="160" cy="100" r="70" style={{ stroke: "var(--accent)", strokeWidth: 3, fill: "var(--accent)", fillOpacity: 0.22 }} />
          <circle cx="160" cy="100" r="42" style={{ stroke: "var(--accent)", strokeWidth: 2, fill: "var(--bg-surface)" }} />
          <circle cx="160" cy="100" r="34" style={{ fill: "var(--accent)", opacity: 0.35 }} />
        </svg>
        {pontos.map((ponto, i) => (
          <button key={ponto.nome} type="button" onClick={() => setAtivo(i)} aria-label={ponto.nome} aria-pressed={ativo === i} className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 text-xs font-bold" style={{ left: `${(ponto.x / 320) * 100}%`, top: `${(ponto.y / 200) * 100}%`, borderColor: "var(--accent)", backgroundColor: ativo === i ? "var(--accent)" : "var(--bg-surface)", color: "var(--text-primary)" }}>
            {i + 1}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-[2.75rem] text-center text-sm" style={SECUNDARIO}>
        {ativo === null ? "Tocá un número para ver la estructura." : <><strong style={PRINCIPAL}>{pontos[ativo].nome}:</strong> {pontos[ativo].funcao}</>}
      </p>
    </div>
  );
}

function Cuestionario({ pregunta, opciones, correcta, explicacion }: Extract<ExemploDoPasso, { tipo: "cuestionario" }>) {
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const respondida = escolhida !== null;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <p className="text-base font-semibold" style={PRINCIPAL}>{pregunta}</p>
      {opciones.map((opcao, i) => {
        const certa = respondida && i === correcta;
        const errada = escolhida === i && i !== correcta;
        const cor = certa ? "var(--success)" : errada ? "var(--accent)" : "var(--border)";
        return (
          <button key={opcao} type="button" disabled={respondida} onClick={() => setEscolhida(i)} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm disabled:cursor-default" style={{ borderColor: cor, ...PRINCIPAL }}>
            {opcao}
            {certa && <Check size={18} aria-label="Correcta" style={{ color: "var(--success)" }} />}
            {errada && <X size={18} aria-label="Incorrecta" style={{ color: "var(--accent)" }} />}
          </button>
        );
      })}
      <div aria-live="polite">
        {respondida && (
          <div className="flex flex-col gap-2 rounded-xl p-3 text-sm" style={{ backgroundColor: "var(--bg-elevated)" }}>
            <p style={SECUNDARIO}><strong style={PRINCIPAL}>{escolhida === correcta ? "¡Bien!" : "Casi."}</strong> {explicacion}</p>
            <button type="button" onClick={() => setEscolhida(null)} className="self-start cursor-pointer text-sm font-semibold underline" style={PRINCIPAL}>Probar otra vez</button>
          </div>
        )}
      </div>
    </div>
  );
}

export function ConteudoDoExemplo({ exemplo }: { exemplo: ExemploDoPasso }) {
  switch (exemplo.tipo) {
    case "video": return <Video {...exemplo} />;
    case "articulo": return <Articulo {...exemplo} />;
    case "atlas": return <Atlas {...exemplo} />;
    case "cuestionario": return <Cuestionario {...exemplo} />;
  }
}
