import type { JSONContent } from "@tiptap/react";
import { getTopicoPorSlug } from "@/lib/db/topicos";
import { ArtigoComEnlaces } from "@/components/student/ArtigoComEnlaces";
import { TablasSection } from "@/components/student/TablasSection";
import { TopicVideoSection } from "@/components/student/TopicVideoSection";
import { TopicAtlasSection, type AtlasBlock } from "@/components/student/TopicAtlasSection";
import { TopicQuizSection } from "@/components/student/TopicQuizSection";
import { TopicAtlas3DSection, type ModeloParaAluno } from "@/components/student/TopicAtlas3DSection";
import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { ArtigoLidoTracker } from "@/components/student/ArtigoLidoTracker";
import type { ResumoTentativas } from "@/lib/db/tentativas";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { FileText } from "lucide-react";

type Topico = NonNullable<Awaited<ReturnType<typeof getTopicoPorSlug>>>;

export type TopicSection = { id: string; label: string; icon: React.ReactNode; done?: boolean };

interface TopicSectionsProps {
  sections: Pick<TopicSection, "id" | "label">[];
  topico: Topico;
  backUrl: string;
  resumoQuizzes?: Record<string, ResumoTentativas>;
  artigoLido?: boolean;
  videoAssistido?: boolean;
  videoPosicao?: number;
  modelos3d?: ModeloParaAluno[];
}

export function TopicSections({ sections, topico, backUrl, resumoQuizzes, artigoLido = false, videoAssistido = false, videoPosicao = 0, modelos3d = [] }: TopicSectionsProps) {
  return (
    <div className="flex flex-col gap-12">
      {sections.map((section, idx) => (
        <RevelarAoRolar key={section.id} id={section.id} style={{ scrollMarginTop: 60 }}>
          {/* Cabeçalho numerado */}
          <div className="flex items-center gap-3 mb-5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold border-2"
              style={{ borderColor: "var(--border)", color: "var(--text-muted)", backgroundColor: "var(--bg-elevated)" }}
            >
              {idx + 1}
            </div>
            <div>
              <h2 className="text-base font-semibold" style={{ color: "var(--accent)" }}>
                {section.label}
              </h2>
              <span aria-hidden="true" className="traco-secao traco-cresce block mt-1 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
            </div>
          </div>

          {/* Conteúdo — IDs prefixados com "-tour" para o TopicTour não conflitar com os IDs de âncora das seções */}
          {section.id === "video" && <TopicVideoSection video={topico.video} extras={topico.videos_extras} playerId="video-tour" topicoId={topico.id} jaAssistido={videoAssistido} posicaoInicial={videoPosicao} />}
          {section.id === "articulo" && (
            topico.artigo?.content
              ? (
                <>
                  <ArtigoComEnlaces
                    content={topico.artigo.content as JSONContent}
                    contexto={{
                      rotulo: `${topico.area.disciplina.nome} · ${topico.area.nome}`,
                      cor: topico.area.cor_destaque ?? topico.area.disciplina.cor_destaque ?? "var(--accent)",
                    }}
                  />
                  <ArtigoLidoTracker topicoId={topico.id} jaLido={artigoLido} />
                </>
              )
              : <EstadoVazio compacto selo={["muy", "pronto"]} icone={FileText} texto="Artículo no disponible aún." />
          )}
          {section.id === "tablas" && <TablasSection tabelas={topico.tabelas ?? []} />}
          {section.id === "cuestionario" && (
            <div id="cuestionario-tour">
              <TopicQuizSection
                quizzes={(topico.quizzes ?? []).map((j) => j.quiz)}
                backUrl={backUrl}
                resumos={resumoQuizzes}
                materia={topico.area.nome}
              />
            </div>
          )}
          {section.id === "atlas3d" && <TopicAtlas3DSection modelos={modelos3d} firstItemId="atlas3d-tour" />}
          {section.id === "atlas" && (() => {
            const allBlocks: AtlasBlock[] = [
              ...(topico.imagens ?? []).map(img => ({ type: "imagem" as const, ...img })),
              ...(topico.grupos_imagens ?? []).map(g => ({ type: "grupo" as const, ...g })),
            ].sort((a, b) => a.ordem - b.ordem);
            return <TopicAtlasSection blocks={allBlocks} firstItemId="atlas-tour" />;
          })()}
        </RevelarAoRolar>
      ))}
    </div>
  );
}
