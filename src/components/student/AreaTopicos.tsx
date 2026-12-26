"use client";

import { useState, useEffect } from "react";
import { CardDestaqueArea } from "./CardDestaqueArea";
import { useIsMobile } from "@/hooks/useIsMobile";
import { LegendaDeStatus } from "./LegendaDeStatus";
import { TemaCard, type TemaDoCard } from "./TemaCard";
import { AnelProgresso } from "./AnelProgresso";
import { resumoProgresso, type StatusTopico } from "@/lib/progresso";
import Link from "next/link";
import { nomeDoNivel } from "@/lib/brand";
import {
  Search, ChevronRight, ChevronLeft,
} from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { cascata } from "@/lib/motion";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";

type Props = {
  cursoSlug: string;
  disciplinaSlug: string;
  areaSlug: string;
  cursoNome: string;
  disciplinaNome: string;
  areaNome: string;
  areaDescricao?: string | null;
  capaUrl?: string | null;
  capaUrlLight?: string | null;
  topicos: TemaDoCard[];
  statusTopicos: Record<string, StatusTopico | null>;
  accentColor: string;
};

export function AreaTopicos({
  cursoSlug,
  disciplinaSlug,
  areaSlug,
  cursoNome,
  disciplinaNome,
  areaNome,
  areaDescricao,
  capaUrl,
  capaUrlLight,
  topicos,
  statusTopicos,
  accentColor,
}: Props) {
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
  const capaDisplay = (isLight && capaUrlLight) ? capaUrlLight : capaUrl;
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? topicos.filter(
        (t) =>
          t.titulo.toLowerCase().includes(search.toLowerCase()) ||
          t.descricao_curta?.toLowerCase().includes(search.toLowerCase())
      )
    : topicos;

  const basePath = `/cursos/${cursoSlug}/${disciplinaSlug}/${areaSlug}`;
  const firstTopico = topicos[0];
  const resumo = resumoProgresso(topicos, statusTopicos);

  return (
    <div>
      {/* Breadcrumb sticky */}
      <div
        className="sticky top-0 z-20 w-full border-b"
        style={{ height: 48, ...VIDRO_FOSCO, borderColor: "var(--border)" }}
      >
        <div className="flex items-center h-full px-4 lg:px-8 max-w-5xl mx-auto gap-2">
          {isMobile ? (
            <>
              {/* Mobile: botão voltar + nome da área */}
              <Link
                href={`/cursos/${cursoSlug}/${disciplinaSlug}`}
                className="flex items-center gap-1 shrink-0 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                <span className="truncate max-w-[110px] font-medium">{disciplinaNome}</span>
              </Link>
              <span
                className="flex-1 text-center text-sm font-semibold truncate px-1"
                style={{ color: "var(--text-primary)" }}
              >
                {areaNome}
              </span>
            </>
          ) : (
            <>
              {/* Desktop: breadcrumb completo + busca */}
              <nav
                className="flex items-center gap-1.5 text-sm flex-1 min-w-0 overflow-hidden"
                style={{ color: "var(--text-muted)" }}
              >
                <Link href="/cursos" className="breadcrumb-link shrink-0">{nomeDoNivel("curso", { plural: true })}</Link>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <Link href={`/cursos/${cursoSlug}`} className="breadcrumb-link truncate max-w-[72px]">{cursoNome}</Link>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <Link href={`/cursos/${cursoSlug}/${disciplinaSlug}`} className="breadcrumb-link truncate max-w-[80px]">{disciplinaNome}</Link>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate font-semibold" style={{ color: "var(--text-primary)" }}>{areaNome}</span>
              </nav>
              <div className="relative shrink-0 w-44">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar..."
                  className="canto-pilula w-full rounded-md border py-1.5 pl-4 pr-7 text-xs outline-none transition-colors"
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

      {/* Layout 2 colunas */}
      <div className="flex max-w-5xl mx-auto px-4 lg:px-8 overflow-hidden">

        {/* Sidebar esquerda */}
        <aside
          className="hidden lg:flex flex-col shrink-0 w-56 sticky self-start py-8 pr-6 gap-0.5"
          style={{ top: 48, maxHeight: "calc(100vh - 48px)", overflowY: "auto" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-3 px-2" style={{ color: "var(--text-muted)" }}>
            {areaNome}
          </p>
          {topicos.map((t) => (
            <Link
              key={t.id}
              href={`${basePath}/${t.slug}`}
              className="canto-pilula flex items-center gap-2 text-sm py-2 px-2 rounded-md transition-colors hover:bg-[var(--bg-elevated)] group"
              style={{ color: "var(--text-secondary)" }}
            >
              <AnelProgresso completos={statusTopicos[t.id] === "completa" ? 1 : 0} total={1} cor={accentColor} />
              <span className="truncate group-hover:text-[var(--text-primary)] transition-colors">{t.titulo}</span>
            </Link>
          ))}
        </aside>

        {/* Conteúdo principal */}
        <div
          className="flex-1 min-w-0 py-8 lg:pl-8 lg:border-l"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Título da área */}
          {!search && (
            <h1 className="entra text-2xl font-bold mb-6" style={{ color: accentColor, ...cascata(1) }}>
              {areaNome}
            </h1>
          )}

          {/* Search — mobile inline (logo abaixo do título ou do card) */}
          <div className="md:hidden mb-5 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tema..."
              className="canto-pilula w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none transition-colors"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--text-primary)" }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: "var(--text-muted)" }} />
          </div>

          {/* Card de destaque */}
          {!search && firstTopico && (
            <CardDestaqueArea
              trilha={`${cursoNome} › ${disciplinaNome} › ${areaNome}`}
              titulo={firstTopico.titulo}
              descricao={areaDescricao ?? firstTopico.descricao_curta}
              capa={capaDisplay ?? null}
              capaAlt={areaNome}
              completos={resumo.completos}
              total={resumo.total}
              acao={resumo.acao}
              href={`${basePath}/${(resumo.proximo ?? firstTopico).slug}`}
              accentColor={accentColor}
            />
          )}

          {/* Lista de tópicos */}
          {(!!search || topicos.length > 0) && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {search ? `${filtered.length} resultado${filtered.length !== 1 ? "s" : ""}` : `${topicos.length} tema${topicos.length !== 1 ? "s" : ""}`}
              </p>
              <span style={{ color: "var(--text-muted)" }}><LegendaDeStatus cor={accentColor} /></span>
            </div>
          )}

          {filtered.length === 0 ? (
            search ? (
              <EstadoVazio
                key="busca" selo={["sin", "resultados"]} icone={Search} cor={accentColor}
                texto={`No encontramos temas con "${search}".`}
                acao={<button type="button" onClick={() => setSearch("")} className={CLASSE_ACAO_VAZIO}>Limpiar búsqueda</button>}
              />
            ) : (
              <EstadoVazio
                selo={["muy", "pronto"]} cor={accentColor}
                texto={`Estamos preparando los temas de ${areaNome}.`}
                acao={<Link href={`/cursos/${cursoSlug}/${disciplinaSlug}`} className={CLASSE_ACAO_VAZIO}>Volver a {disciplinaNome}</Link>}
              />
            )
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((topico) => (
                <TemaCard
                  key={topico.id}
                  tema={topico}
                  numero={topicos.indexOf(topico) + 1}
                  href={`${basePath}/${topico.slug}`}
                  status={statusTopicos[topico.id]}
                  accentColor={accentColor}
                  isMobile={isMobile}
                  ordem={topicos.indexOf(topico) + 3}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
