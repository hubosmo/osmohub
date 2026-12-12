"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useIsClient } from "@/hooks/useIsClient";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLocalStorageValue } from "@/hooks/useStoredValue";
import type { LastTopicData } from "./LastTopicTracker";
import { CapaReflexo } from "./CapaReflexo";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

export function ContinuarUnidad({ serverData }: { serverData?: LastTopicData | null }) {
  const isClient = useIsClient();
  const [rawLocal] = useLocalStorageValue("osmo_last_topic");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMobile = useIsMobile();

  // Só usa localStorage se o servidor não trouxe dados
  const topic = useMemo<LastTopicData | null>(() => {
    if (serverData) return serverData;
    if (!rawLocal) return null;
    try {
      return JSON.parse(rawLocal) as LastTopicData;
    } catch {
      return null;
    }
  }, [serverData, rawLocal]);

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
          className="shrink-0 px-4 py-2 rounded-lg text-xs font-bold text-white uppercase tracking-wide transition-colors"
          style={{ backgroundColor: "var(--accent)" }}
        >
          Explorar
        </Link>
      </div>
    );
  }

  const src = (!isDark && topic.thumbnailLight) ? topic.thumbnailLight : topic.thumbnail;

  return (
    <div
      className="group rounded-xl border overflow-hidden flex"
      style={{ ...VIDRO_FOSCO, borderColor: "var(--border)", minHeight: 96 }}
    >
      {/* Imagem — ocupa toda a altura à esquerda. As capas de área são quadradas: no celular a caixa tem a
          largura da altura mínima do card (96px), para a capa aparecer inteira em vez de cortada nas laterais */}
      <div className="relative shrink-0 overflow-hidden" style={{ width: isMobile ? 96 : 128, backgroundColor: "var(--bg-elevated)" }}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <BookOpen className="h-7 w-7" style={{ color: "var(--text-muted)" }} />
          </div>
        )}
        <CapaReflexo />
      </div>

      {/* Lado direito: dois blocos empilhados */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Bloco 1: breadcrumb */}
        <div
          className="flex items-center gap-1 px-3 py-2 border-b text-[10px] shrink-0"
          style={{ backgroundColor: "color-mix(in srgb, var(--bg-elevated) 60%, transparent)", borderColor: "var(--border)", color: "var(--text-muted)" }}
        >
          <span className="truncate">{topic.areaNome}</span>
          <span>›</span>
          <span className="font-semibold truncate" style={{ color: "var(--accent)" }}>
            {topic.disciplinaNome}
          </span>
        </div>

        {/* Bloco 2: título + descrição + botão */}
        <div className="flex items-center gap-2 px-3 py-2.5 flex-1">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold leading-snug line-clamp-2" style={{ color: "var(--accent)" }}>
              {topic.titulo}
            </p>
            {topic.descricao && (
              <p className="text-[10px] mt-0.5 line-clamp-1 hidden sm:block" style={{ color: "var(--text-muted)" }}>
                {topic.descricao}
              </p>
            )}
          </div>
          <Link
            href={topic.path}
            className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white uppercase tracking-wide transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent)" }}
          >
            Continuar
          </Link>
        </div>
      </div>
    </div>
  );
}

function ContinuarSkeleton() {
  return (
    <div
      className="rounded-xl border h-[100px] animate-pulse"
      style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
    />
  );
}
