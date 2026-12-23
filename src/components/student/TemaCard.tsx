import { Dica } from "@/components/ui/Dica";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Check, ChevronRight, Clock, FileText, PlayCircle, Sparkles } from "lucide-react";
import { ROTULO_CURTO_VIDEO_EXTRA, ehTipoVideoExtra, type TipoVideoExtra } from "@/lib/video/tipos-extra";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { ROTULO_STATUS, type StatusTopico } from "@/lib/progresso";
import { EstudiarBtn } from "./EstudiarBtn";
import { TemaDescricao } from "./TemaDescricao";
import { cascata } from "@/lib/motion";

export type TemaDoCard = {
  id: string;
  slug: string;
  titulo: string;
  descricao_curta: string | null;
  duracao_estimada_min: number | null;
  video: { id: string } | null;
  // Vídeos complementares (clase animada...): o card avisa que o tema tem outro conteúdo
  videos_extras?: { tipo: string }[];
  artigo: { id: string } | null;
};

type Props = {
  tema: TemaDoCard;
  numero: number;
  href: string;
  status: StatusTopico | null | undefined;
  accentColor: string;
  isMobile: boolean;
  // Posição na entrada em cascata
  ordem: number;
};

const ACAO: Record<StatusTopico, string> = { "incompleta": "Estudiar", "em-progresso": "Continuar", "completa": "Repasar" };

// Card de um tema nas listas da UP e da área: número (vira ✓ quando concluído), conteúdos e botão conforme o status
export function TemaCard({ tema, numero, href, status, accentColor, isMobile, ordem }: Props) {
  const completo = status === "completa";
  const rotulo = status ? ROTULO_STATUS[status] : undefined;
  const conteudos = (
    <div className="flex items-center gap-2 shrink-0">
      {tema.video && <Selo icone={<PlayCircle className="h-3 w-3" />} texto="Video" />}
      {tema.videos_extras?.filter((e) => ehTipoVideoExtra(e.tipo)).map((e) => (
        <Selo key={e.tipo} icone={<Sparkles className="h-3 w-3" />} texto={ROTULO_CURTO_VIDEO_EXTRA[e.tipo as TipoVideoExtra]} />
      ))}
      {tema.artigo && <Selo icone={<FileText className="h-3 w-3" />} texto="Artículo" />}
      {tema.duracao_estimada_min && (
        <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
          <Clock className="h-3 w-3" />
          {tema.duracao_estimada_min} min
        </span>
      )}
    </div>
  );

  return (
    <Link
      href={href}
      data-som="cartao"
      className="entra group relative hover:z-20 flex items-center gap-3 sm:gap-4 px-4 py-3.5 rounded-xl border border-[var(--border)] transition-transform duration-200 motion-safe:hover:-translate-y-0.5 no-underline"
      style={{ ...VIDRO_FOSCO, ...cascata(ordem), "--tema-cor": accentColor } as CSSProperties}
    >
      <Dica texto={rotulo} className="inline-flex shrink-0">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums ${completo ? "selo-salta" : ""}`}
        style={{
          borderColor: status === "em-progresso" || completo ? accentColor : "var(--border)",
          backgroundColor: completo ? accentColor : "transparent",
          color: completo ? "white" : status === "em-progresso" ? accentColor : "var(--text-secondary)",
        }}
      >
        {completo ? <Check className="h-4 w-4" aria-hidden="true" /> : numero}
        {rotulo && <span className="sr-only">{rotulo}</span>}
      </span>
      </Dica>

      <div className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--tema-cor)] transition-colors">
          {tema.titulo}
        </span>
        <TemaDescricao texto={tema.descricao_curta} expande={!isMobile} />
        {isMobile && <div className="mt-1.5">{conteudos}</div>}
      </div>

      {isMobile ? (
        <ChevronRight className="shrink-0 h-4 w-4" style={{ color: "var(--text-muted)" }} />
      ) : (
        <>
          {conteudos}
          <EstudiarBtn accentColor={accentColor} rotulo={ACAO[status ?? "incompleta"]} />
        </>
      )}
    </Link>
  );
}

function Selo({ icone, texto }: { icone: React.ReactNode; texto: string }) {
  return (
    <span
      className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-secondary)" }}
    >
      {icone} {texto}
    </span>
  );
}
