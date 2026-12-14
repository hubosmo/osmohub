import { BookOpen, ClipboardCheck, PlayCircle } from "lucide-react";
import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
import { SituacionProblema } from "@/components/student/SituacionProblema";
import { MARCA, nomeDoNivel } from "@/lib/brand";
import { cascata } from "@/lib/motion";
import { textoSemHtml } from "@/lib/utils";
import type { UnidadeDaPortada } from "./montar-materias";

// O miolo do popup: situação problema (como dentro da plataforma), o que há para estudar e as áreas
export function ResumoDaUnidade({ unidade }: { unidade: UnidadeDaPortada }) {
  const { videos, artigos, questionarios } = unidade.conteudo;
  const itens = [
    { icone: PlayCircle, total: videos, nome: videos === 1 ? "video" : "videos" },
    { icone: BookOpen, total: artigos, nome: artigos === 1 ? "artículo" : "artículos" },
    { icone: ClipboardCheck, total: questionarios, nome: questionarios === 1 ? "cuestionario" : "cuestionarios" },
  ].filter((item) => item.total > 0);

  return (
    <div className="flex flex-col gap-4">
      {unidade.situacao && (MARCA.recursos.situacaoProblema
        ? <SituacionProblema texto={unidade.situacao} />
        : <p className="entra text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{textoSemHtml(unidade.situacao)}</p>)}

      {itens.length > 0 && (
        <ul className="entra flex flex-wrap gap-x-4 gap-y-2" style={cascata(2)}>
          {itens.map(({ icone: Icone, total, nome }) => (
            <li key={nome} className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              <Icone size={16} aria-hidden="true" style={{ color: "var(--accent)" }} />
              {total} {nome}
            </li>
          ))}
        </ul>
      )}

      {/* Uma bolha por área, como as da tela de questionários; a que ainda não tem tema fica vazia */}
      {unidade.areas.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-4 pt-1 md:justify-start">
          {unidade.areas.map((area, i) => (
            <li key={area.id} className="entra flex w-24 flex-col items-center gap-1 text-center" style={cascata(3 + i)}>
              <span className="bolha-vazio mb-0.5" style={{ animationDelay: `${i * 0.5}s` }}>
                <EsferaDaMateria nome={area.nome} cor={area.cor ?? "var(--accent)"} ativa={area.temas > 0} />
              </span>
              <span className="line-clamp-2 text-xs font-semibold leading-tight" style={{ color: area.temas > 0 ? "var(--text-primary)" : "var(--text-muted)" }}>
                {area.nome}
              </span>
              <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {area.temas === 0 ? "próximamente" : `${area.temas} ${nomeDoNivel("topico", { quantidade: area.temas, minusculo: true })}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
