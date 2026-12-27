"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useIsClient } from "@/hooks/useIsClient";
import { useImagePreload } from "@/hooks/useImagePreload";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLocalStorageValue } from "@/hooks/useStoredValue";
import type { LastTopicData } from "./LastTopicTracker";
import { CapaReflexo } from "./CapaReflexo";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { StatusBadge } from "./StatusBadge";
import type { ProgressoContinuar } from "@/lib/progresso";

// `inicio`: aluno que ainda não abriu nenhum tema; traz o que o primeiro tema tem (vídeo, artigo, cuestionario)
type DadosContinuar = LastTopicData & { progresso?: ProgressoContinuar; inicio?: string[] };

// Card do último tema visto (ou do primeiro, para quem está começando). O progresso só vem do servidor; o localStorage é o reserva sem ele.
export function ContinuarUnidad({ serverData }: { serverData?: DadosContinuar | null }) {
  const isClient = useIsClient();
  const [rawLocal] = useLocalStorageValue("osmo_last_topic");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMobile = useIsMobile();

  // Só usa localStorage se o servidor não trouxe dados
  const topic = useMemo<DadosContinuar | null>(() => {
    if (serverData) return serverData;
    if (!rawLocal) return null;
    try {
      return JSON.parse(rawLocal) as LastTopicData;
    } catch {
      return null;
    }
  }, [serverData, rawLocal]);

  // As duas capas (escura e clara) já baixadas e decodificadas: trocar de tema não espera a imagem
  useImagePreload([topic?.thumbnail ?? "", topic?.thumbnailLight ?? ""]);

  if (!serverData && !isClient) return <ContinuarSkeleton />;

  if (!topic) {
    return (
      <div
        className="flex items-center gap-4 rounded-xl border p-5"
        style={{ ...VIDRO_FOSCO, borderColor: "var(--border)" }}
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <BookOpen className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            Todavía no has empezado a estudiar.
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Explora los temas disponibles y comienza tu primera unidad.
          </p>
        </div>
        <Link
          href="/cursos"
          data-som="clique"
          className="btn-capa shrink-0 px-4 py-2 rounded-lg text-xs font-bold text-white uppercase tracking-wide transition-colors"
          style={{ backgroundColor: "var(--accent)" }}
        >
          Explorar
        </Link>
      </div>
    );
  }

  const src = (!isDark && topic.thumbnailLight) ? topic.thumbnailLight : topic.thumbnail;

  const { progresso, inicio } = topic;
  const siguiente = progresso?.siguiente ?? null;
  const destino = siguiente?.path ?? topic.path;
  const acao = inicio ? "Comenzar" : progresso?.status !== "completa" ? "Continuar" : siguiente ? "Siguiente tema" : "Repasar";

  const rodape = (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {!!progresso?.total && (
          <>
            <div className="flex-1 max-w-48 rounded-full overflow-hidden" style={{ height: 6, backgroundColor: "var(--bg-elevated)" }}>
              <div className="barra-enche h-full rounded-full" style={{ width: `${(progresso.completos / progresso.total) * 100}%`, backgroundColor: "var(--accent)" }} />
            </div>
            <span className="truncate text-[11px] tabular-nums" style={{ color: "var(--text-secondary)" }}>
              {topic.disciplinaNome} · {progresso.completos} de {progresso.total}
            </span>
          </>
        )}
      </div>
      <span
        data-som="clique"
        className="btn-capa shrink-0 flex items-center gap-1 px-4 py-2 rounded-lg text-[11px] font-bold text-white uppercase tracking-wide transition-opacity group-hover:opacity-90"
        style={{ backgroundColor: "var(--accent)" }}
      >
        {acao}
        <ChevronRight className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </span>
    </div>
  );

  return (
    <Link
      href={destino}
      data-som="cartao"
      className="group block rounded-xl border overflow-hidden no-underline border-[var(--border)] transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
      style={VIDRO_FOSCO}
    >
      <div className="flex">
        {/* As capas de área são quadradas: a caixa também, solta ao lado do texto (igual ao card da matéria) */}
        <div
          className={`relative shrink-0 self-start overflow-hidden rounded-lg ${isMobile ? "m-3 mr-0" : "m-4 mr-0"}`}
          style={{ width: isMobile ? 112 : 160, height: isMobile ? 112 : 160, backgroundColor: "var(--bg-elevated)" }}
        >
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
            <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <BookOpen className="h-7 w-7" style={{ color: "var(--text-muted)" }} />
            </div>
          )}
          <CapaReflexo />
        </div>

        <div className="flex flex-col justify-between gap-3 flex-1 min-w-0 p-3 sm:p-4">
          <div>
            <p className="truncate text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {topic.cursoNome} › {topic.disciplinaNome} › {topic.areaNome}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
              <p className="text-sm sm:text-base font-bold leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
                {topic.titulo}
              </p>
              {inicio && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  Tu primer tema
                </span>
              )}
              {progresso?.status && (
                <span className={progresso.status === "completa" ? "inline-flex selo-salta" : "inline-flex"}>
                  <StatusBadge status={progresso.status} compacto />
                </span>
              )}
            </div>
            {topic.descricao && (
              <p className="text-xs mt-1 line-clamp-1 hidden sm:block" style={{ color: "var(--text-secondary)" }}>
                {topic.descricao}
              </p>
            )}
            {inicio && inicio.length > 0 ? (
              <p className="text-xs mt-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                Incluye: <strong style={{ color: "var(--text-primary)" }}>{new Intl.ListFormat("es").format(inicio)}</strong>
              </p>
            ) : siguiente ? (
              <p className="text-xs mt-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                Sigue: <strong style={{ color: "var(--text-primary)" }}>{siguiente.titulo}</strong>
              </p>
            ) : progresso?.status === "em-progresso" && progresso.falta.length > 0 ? (
              <p className="text-xs mt-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                Te falta: {progresso.falta.map((f) => f.charAt(0).toLowerCase() + f.slice(1)).join(" y ")}
              </p>
            ) : null}
          </div>
          {!isMobile && rodape}
        </div>
      </div>
      {isMobile && <div className="px-3 pb-3">{rodape}</div>}
    </Link>
  );
}

function ContinuarSkeleton() {
  return (
    <div
      className="rounded-xl border h-[160px] sm:h-[192px] animate-pulse"
      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
    />
  );
}
