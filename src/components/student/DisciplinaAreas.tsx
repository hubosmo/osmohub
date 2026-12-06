"use client";

import { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";
import { EstudiarBtn } from "./EstudiarBtn";
import Link from "next/link";
import { nomeDoNivel } from "@/lib/brand";
import {
  Search, ChevronRight, ChevronLeft, BookOpen, PlayCircle,
  FileText, Clock, Circle,
} from "lucide-react";

type Topico = {
  id: string;
  slug: string;
  titulo: string;
  descricao_curta: string | null;
  duracao_estimada_min: number | null;
  video: { id: string } | null;
  artigo: { id: string } | null;
};

type Area = {
  id: string;
  slug: string;
  nome: string;
  descricao: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  topicos: Topico[];
};

type Props = {
  cursoSlug: string;
  disciplinaSlug: string;
  cursoNome: string;
  disciplinaNome: string;
  accentColor: string;
  areas: Area[];
  // Bloco em destaque entre o cabeçalho e as áreas (Oxígeno: a situación problema da UP)
  destaque?: React.ReactNode;
};

export function DisciplinaAreas({
  cursoSlug,
  disciplinaSlug,
  cursoNome,
  disciplinaNome,
  accentColor,
  areas,
  destaque,
}: Props) {
  const [selectedAreaId, setSelectedAreaId] = useState<string>(areas[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [isLight, setIsLight] = useState(false);
  const isMobile = useIsMobile();
  useEffect(() => {
    const html = document.documentElement;
    const updateTheme = () => setIsLight(html.getAttribute("data-theme") === "light");
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const selectedArea = areas.find((a) => a.id === selectedAreaId) ?? areas[0];
  const capaDisplay = selectedArea
    ? (isLight && selectedArea.capa_url_light) ? selectedArea.capa_url_light : selectedArea.capa_url
    : null;
  const query = search.trim().toLowerCase();

  const filteredTopicos = selectedArea
    ? query
      ? selectedArea.topicos.filter(
          (t) =>
            t.titulo.toLowerCase().includes(query) ||
            t.descricao_curta?.toLowerCase().includes(query)
        )
      : selectedArea.topicos
    : [];

  const basePath = `/cursos/${cursoSlug}/${disciplinaSlug}`;
  const firstTopico = selectedArea?.topicos[0];

  return (
    <div>
      {/* Breadcrumb sticky */}
      <div
        className="sticky top-0 z-20 w-full border-b"
        style={{ height: 48, backgroundColor: "var(--bg-nav-bar)", borderColor: "var(--border)" }}
      >
        <div className="flex items-center h-full px-4 lg:px-8 max-w-5xl mx-auto gap-2">
          {isMobile ? (
            <>
              <Link
                href={`/cursos/${cursoSlug}`}
                className="flex items-center gap-1 shrink-0 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                <span className="truncate max-w-[110px] font-medium">{cursoNome}</span>
              </Link>
              <span
                className="flex-1 text-center text-sm font-semibold truncate px-1"
                style={{ color: "var(--text-primary)" }}
              >
                {disciplinaNome}
              </span>
            </>
          ) : (
            <>
              <nav className="flex items-center gap-1.5 text-sm flex-1 min-w-0 overflow-hidden" style={{ color: "var(--text-muted)" }}>
                <Link href="/cursos" className="breadcrumb-link shrink-0">{nomeDoNivel("curso", { plural: true })}</Link>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <Link href={`/cursos/${cursoSlug}`} className="breadcrumb-link truncate max-w-[120px]">{cursoNome}</Link>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate font-semibold" style={{ color: "var(--text-primary)" }}>{disciplinaNome}</span>
              </nav>
              <div className="relative shrink-0 w-44">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar..."
                  className="w-full rounded-md border py-1.5 pl-3 pr-7 text-xs outline-none transition-colors"
                  style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                />
                <Search className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none" style={{ color: "var(--text-muted)" }} />
              </div>
            </>
          )}
        </div>
      </div>

      {destaque && <div className="max-w-5xl mx-auto px-4 lg:px-8 pt-6">{destaque}</div>}

      {/* Layout 2 colunas */}
      <div className="flex max-w-5xl mx-auto px-4 lg:px-8 overflow-hidden">

        {/* Sidebar esquerda — lista de unidades (áreas) */}
        <aside
          className="hidden lg:flex flex-col shrink-0 w-56 sticky self-start py-8 pr-6 gap-0.5"
          style={{ top: 48, maxHeight: "calc(100vh - 48px)", overflowY: "auto" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-3 px-2" style={{ color: "var(--text-muted)" }}>
            {disciplinaNome}
          </p>
          {areas.map((area) => {
            const active = area.id === selectedAreaId;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => { setSelectedAreaId(area.id); setSearch(""); }}
                className="flex items-center gap-2 text-sm py-2 px-2 rounded-md transition-colors text-left w-full"
                style={{
                  backgroundColor: active ? `color-mix(in srgb, ${accentColor} 12%, var(--bg-elevated))` : "transparent",
                  color: active ? accentColor : "var(--text-secondary)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                <Circle
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: active ? accentColor : "var(--text-muted)" }}
                />
                <span className="truncate">{area.nome}</span>
              </button>
            );
          })}
        </aside>

        {/* Conteúdo principal */}
        <div
          className="flex-1 min-w-0 py-8 lg:pl-8 lg:border-l"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Título da disciplina */}
          {!search && (
            <h1 className="text-2xl font-bold mb-6" style={{ color: accentColor }}>
              {disciplinaNome}
            </h1>
          )}

          {/* Busca — mobile inline */}
          {isMobile && (
            <div className="mb-5 relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar tema..."
                className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none transition-colors"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: "var(--text-muted)" }} />
            </div>
          )}

          {/* Tabs de áreas — mobile only */}
          {isMobile && areas.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-3 mb-4 -mx-4 px-4 scrollbar-none">
              {areas.map((area) => {
                const active = area.id === selectedAreaId;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => { setSelectedAreaId(area.id); setSearch(""); }}
                    className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
                    style={{
                      backgroundColor: active ? accentColor : "var(--bg-elevated)",
                      color: active ? "#fff" : "var(--text-secondary)",
                      border: `1px solid ${active ? accentColor : "var(--border)"}`,
                    }}
                  >
                    {area.nome}
                  </button>
                );
              })}
            </div>
          )}

          {/* Card de destaque da unidade selecionada (com capa). Aparece mesmo sem temas publicados: aí mostra
              "Próximamente" no lugar do botão */}
          {!search && selectedArea && (
            <div
              className="rounded-2xl overflow-hidden mb-6 flex flex-row"
              style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}
            >
              {/* Imagem — quadrada no mobile, altura livre no desktop */}
              <div
                className="shrink-0 overflow-hidden border-r"
                style={{
                  borderColor: "var(--border)",
                  width: isMobile ? 88 : 144,
                  aspectRatio: isMobile ? "1/1" : undefined,
                  backgroundColor: `color-mix(in srgb, ${accentColor} 12%, var(--bg-elevated))`,
                }}
              >
                {capaDisplay ? (
                  // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
                  <img src={capaDisplay} alt={selectedArea.nome} className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="h-8 w-8 opacity-40" style={{ color: accentColor }} />
                  </div>
                )}
              </div>

              {/* Conteúdo */}
              <div
                className="flex-1 min-w-0 flex flex-col justify-between"
                style={{ padding: isMobile ? "10px 12px" : "20px" }}
              >
                <div>
                  <p
                    className="font-bold mb-1"
                    style={{
                      color: accentColor,
                      fontSize: isMobile ? "13px" : "15px",
                      lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical" as const,
                      overflow: "hidden",
                    }}
                  >
                    {selectedArea.nome}
                  </p>
                  {selectedArea.descricao && (
                    <p
                      className="line-clamp-2"
                      style={{
                        color: "var(--text-secondary)",
                        fontSize: isMobile ? "11px" : "13px",
                        lineHeight: 1.5,
                        display: isMobile ? "-webkit-box" : undefined,
                        WebkitLineClamp: isMobile ? 2 : undefined,
                        WebkitBoxOrient: isMobile ? "vertical" as const : undefined,
                        overflow: isMobile ? "hidden" : undefined,
                      }}
                    >
                      {selectedArea.descricao}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <div className="flex-1 rounded-full" style={{ height: 3, backgroundColor: "var(--bg-elevated)" }}>
                      <div className="h-full w-0 rounded-full" style={{ backgroundColor: accentColor }} />
                    </div>
                    <span className="shrink-0 tabular-nums" style={{ color: "var(--text-muted)", fontSize: "10px" }}>
                      0/{selectedArea.topicos.length}
                    </span>
                  </div>
                  {firstTopico ? (
                    <Link
                      href={`${basePath}/${selectedArea.slug}/${firstTopico.slug}`}
                      className="shrink-0 rounded-lg font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{
                        backgroundColor: accentColor,
                        color: "#fff",
                        fontSize: isMobile ? "11px" : "13px",
                        padding: isMobile ? "5px 10px" : "6px 16px",
                      }}
                    >
                      {isMobile ? "Comenzar" : "Comenzar curso"}
                    </Link>
                  ) : (
                    <span className="shrink-0 whitespace-nowrap" style={{ color: "var(--text-muted)", fontSize: isMobile ? "11px" : "12px" }}>
                      Próximamente
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Lista de tópicos da unidade selecionada */}
          {selectedArea && (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                {query
                  ? `${filteredTopicos.length} resultado${filteredTopicos.length !== 1 ? "s" : ""}`
                  : `${selectedArea.topicos.length} tema${selectedArea.topicos.length !== 1 ? "s" : ""}`}
              </p>

              {filteredTopicos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <BookOpen className="h-8 w-8" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    {query ? `Sin resultados para "${search}"` : "Sin temas disponibles aún."}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredTopicos.map((topico) => (
                    <Link
                      key={topico.id}
                      href={`${basePath}/${selectedArea.slug}/${topico.slug}`}
                      className="group flex items-center gap-3 sm:gap-4 px-4 py-3.5 rounded-xl transition-colors hover:bg-[var(--bg-elevated)] no-underline"
                      style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}
                    >
                      <Circle className="shrink-0 h-5 w-5" style={{ color: "var(--border)" }} />

                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-sm truncate block" style={{ color: "var(--accent)" }}>
                          {topico.titulo}
                        </span>
                        {topico.descricao_curta && (
                          <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>
                            {topico.descricao_curta}
                          </p>
                        )}
                      </div>

                      {isMobile ? (
                        <ChevronRight className="shrink-0 h-4 w-4" style={{ color: "var(--text-muted)" }} />
                      ) : (
                        <>
                          <div className="flex items-center gap-2 shrink-0">
                            {topico.video && (
                              <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded"
                                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}>
                                <PlayCircle className="h-3 w-3" /> Video
                              </span>
                            )}
                            {topico.artigo && (
                              <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded"
                                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}>
                                <FileText className="h-3 w-3" /> Artículo
                              </span>
                            )}
                            {topico.duracao_estimada_min && (
                              <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                                <Clock className="h-3 w-3" />
                                {topico.duracao_estimada_min} min
                              </span>
                            )}
                          </div>
                          <EstudiarBtn accentColor={accentColor} />
                        </>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
