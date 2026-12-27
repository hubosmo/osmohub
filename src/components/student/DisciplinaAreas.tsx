"use client";

import { useState, useEffect } from "react";
import { CardDestaqueArea } from "./CardDestaqueArea";
import { useIsMobile } from "@/hooks/useIsMobile";
import { LegendaDeStatus } from "./LegendaDeStatus";
import { TemaCard, type TemaDoCard } from "./TemaCard";
import { AnelProgresso } from "./AnelProgresso";
import { ProgressoUP, CheckConcluido } from "./ProgressoUP";
import { fonteCapa } from "./fonte-capa";
import { resumoProgresso, type StatusTopico } from "@/lib/progresso";
import Link from "next/link";
import { nomeDoNivel, MARCA } from "@/lib/brand";
import {
  Search, ChevronRight, ChevronLeft,
} from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { FundoDeTela } from "./FundoDeTela";
import { useImagePreload } from "@/hooks/useImagePreload";
import { useSessionStorageValue } from "@/hooks/useStoredValue";
import type { DadosFundo } from "@/lib/fundos";
import { cascata } from "@/lib/motion";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";

type Area = DadosFundo & {
  id: string;
  slug: string;
  nome: string;
  descricao: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  topicos: TemaDoCard[];
};

type Props = {
  cursoSlug: string;
  disciplinaSlug: string;
  cursoNome: string;
  disciplinaNome: string;
  accentColor: string;
  areas: Area[];
  statusTopicos: Record<string, StatusTopico | null>;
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
  statusTopicos,
  destaque,
}: Props) {
  // A área escolhida fica lembrada na aba: ao voltar de um tema, a página abre nela e não na primeira
  const [areaGuardada, setSelectedAreaId] = useSessionStorageValue(`area:${cursoSlug}/${disciplinaSlug}`);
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

  const selectedArea = areas.find((a) => a.id === areaGuardada) ?? areas[0];
  const selectedAreaId = selectedArea?.id;
  const capaDisplay = selectedArea
    ? (isLight && selectedArea.capa_url_light) ? selectedArea.capa_url_light : selectedArea.capa_url
    : null;
  // As duas capas da área já baixadas e decodificadas: trocar de tema não espera a imagem
  useImagePreload([selectedArea?.capa_url ?? "", selectedArea?.capa_url_light ?? ""]);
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
  const resumo = resumoProgresso(selectedArea?.topicos ?? [], statusTopicos);
  const resumoUP = resumoProgresso(areas.flatMap((a) => a.topicos), statusTopicos);
  const temAreaVazia = areas.some((a) => a.topicos.length === 0);
  // Saída oferecida quando a área escolhida ainda não tem temas
  const areaComTemas = areas.find((a) => a.topicos.length > 0);

  return (
    <div>
      {/* Na página da UP a área é escolhida na tela: o fundo acompanha a selecionada */}
      <FundoDeTela fundo={selectedArea} classe="fundo-area" />

      {/* Breadcrumb sticky */}
      <div
        className="sticky top-0 z-20 w-full border-b"
        style={{ height: 48, ...VIDRO_FOSCO, borderColor: "var(--border)" }}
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

      {destaque && <div className="max-w-5xl mx-auto px-4 lg:px-8 pt-6">{destaque}</div>}

      {/* Layout 2 colunas */}
      <div className="flex max-w-5xl mx-auto px-4 lg:px-8 overflow-hidden">

        {/* Sidebar esquerda — lista de unidades (áreas) */}
        <aside
          className="hidden lg:flex flex-col shrink-0 w-56 sticky self-start py-8 pr-6 gap-0.5"
          style={{ top: 48, maxHeight: "calc(100vh - 48px)", overflowY: "auto" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-3 px-2" style={{ color: "var(--text-muted)" }}>
            {nomeDoNivel("area", { plural: true })}
          </p>
          {areas.map((area, i) => {
            const active = area.id === selectedAreaId;
            const { completos, total } = resumoProgresso(area.topicos, statusTopicos);
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => { setSelectedAreaId(area.id); setSearch(""); }}
                className={`canto-pilula entra relative flex items-center gap-2 text-sm py-2 px-2 rounded-md transition-colors text-left w-full ${active ? "" : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"}`}
                style={{
                  ...(active ? { backgroundColor: `color-mix(in srgb, ${accentColor} 12%, var(--bg-elevated))`, color: accentColor } : {}),
                  fontWeight: active ? 600 : 400,
                  ...cascata(i + 1),
                }}
              >
                {active && (
                  <span aria-hidden="true" className="traco-lateral absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full" style={{ backgroundColor: accentColor }} />
                )}
                {total > 0 && completos === total
                  ? <CheckConcluido />
                  : <AnelProgresso completos={completos} total={total} cor={accentColor} />}
                <span className="truncate flex-1">{area.nome}</span>
                {(total > 0 || area.topicos.length === 0) && (
                  <span className="shrink-0 text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                    {total > 0 ? `${completos}/${total}` : "Próximamente"}
                  </span>
                )}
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
            <div className="flex items-center justify-between gap-3 mb-6">
              <h1
                style={{ color: accentColor, ...cascata(1) }}
                className={`entra ${MARCA.recursos.tituloCapa ? `${fonteCapa.className} text-3xl` : "text-2xl font-bold"}`}
              >
                {disciplinaNome}
                <span aria-hidden="true" className="traco-cresce block mt-1.5 h-[3px] w-10 rounded-full" style={{ backgroundColor: accentColor }} />
              </h1>
              <ProgressoUP completos={resumoUP.completos} total={resumoUP.total} temAreaVazia={temAreaVazia} cor={accentColor} />
            </div>
          )}

          {/* Busca — mobile inline */}
          {isMobile && (
            <div className="mb-5 relative">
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
          )}

          {/* Tabs de áreas — mobile only */}
          {isMobile && areas.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-3 mb-4 -mx-4 px-4 scrollbar-none">
              {areas.map((area) => {
                const active = area.id === selectedAreaId;
                const progresso = resumoProgresso(area.topicos, statusTopicos);
                const concluida = progresso.total > 0 && progresso.completos === progresso.total;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => { setSelectedAreaId(area.id); setSearch(""); }}
                    className="flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
                    style={{
                      backgroundColor: active ? accentColor : "var(--bg-elevated)",
                      color: active ? "#fff" : "var(--text-secondary)",
                      border: `1px solid ${active ? accentColor : "var(--border)"}`,
                    }}
                  >
                    {concluida && <CheckConcluido tamanho={14} />}
                    {area.nome}
                  </button>
                );
              })}
            </div>
          )}

          {/* Card de destaque da unidade selecionada (com capa). Aparece mesmo sem temas publicados: aí mostra
              "Próximamente" no lugar do botão */}
          {!search && selectedArea && (
            <CardDestaqueArea
              key={selectedArea.id}
              trilha={`${cursoNome} › ${disciplinaNome}`}
              siguiente={resumo.acao === "Repasar" ? null : resumo.proximo?.titulo}
              titulo={selectedArea.nome}
              descricao={selectedArea.descricao}
              capa={capaDisplay}
              capaAlt={selectedArea.nome}
              completos={resumo.completos}
              total={resumo.total}
              acao={resumo.acao}
              href={resumo.proximo ? `${basePath}/${selectedArea.slug}/${resumo.proximo.slug}` : null}
              accentColor={accentColor}
            />
          )}

          {areas.length === 0 && (
            <EstadoVazio
              selo={["muy", "pronto"]} cor={accentColor}
              texto={`Estamos preparando el contenido de ${disciplinaNome}.`}
              acao={<Link href={`/cursos/${cursoSlug}`} className={CLASSE_ACAO_VAZIO}>Volver a {cursoNome}</Link>}
            />
          )}

          {/* Lista de tópicos da unidade selecionada */}
          {selectedArea && (
            <>
              {(!!query || selectedArea.topicos.length > 0) && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    {query
                      ? `${filteredTopicos.length} resultado${filteredTopicos.length !== 1 ? "s" : ""}`
                      : `${selectedArea.topicos.length} tema${selectedArea.topicos.length !== 1 ? "s" : ""}`}
                  </p>
                  <span style={{ color: "var(--text-muted)" }}><LegendaDeStatus cor={accentColor} /></span>
                </div>
              )}

              {filteredTopicos.length === 0 ? (
                query ? (
                  <EstadoVazio
                    key="busca" selo={["sin", "resultados"]} icone={Search} cor={accentColor}
                    texto={`No encontramos temas con "${search}".`}
                    acao={<button type="button" onClick={() => setSearch("")} className={CLASSE_ACAO_VAZIO}>Limpiar búsqueda</button>}
                  />
                ) : (
                  <EstadoVazio
                    key={selectedArea.id} selo={["muy", "pronto"]} cor={accentColor}
                    texto={`Estamos preparando los temas de ${selectedArea.nome}.`}
                    acao={areaComTemas && (
                      <button type="button" onClick={() => setSelectedAreaId(areaComTemas.id)} className={CLASSE_ACAO_VAZIO}>
                        Ver {areaComTemas.nome}
                      </button>
                    )}
                  />
                )
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredTopicos.map((topico) => (
                    <TemaCard
                      key={topico.id}
                      tema={topico}
                      numero={selectedArea.topicos.indexOf(topico) + 1}
                      href={`${basePath}/${selectedArea.slug}/${topico.slug}`}
                      status={statusTopicos[topico.id]}
                      accentColor={accentColor}
                      isMobile={isMobile}
                      ordem={selectedArea.topicos.indexOf(topico) + 3}
                    />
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
