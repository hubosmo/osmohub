import { useState, type ReactNode } from "react";
import { BookOpen, ClipboardCheck, PlayCircle } from "lucide-react";
import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
import { SituacionProblema } from "@/components/student/SituacionProblema";
import { MARCA, nomeDoNivel } from "@/lib/brand";
import { cascata } from "@/lib/motion";
import { textoSemHtml } from "@/lib/utils";
import type { UnidadeDaPortada } from "./montar-materias";

// O miolo do popup: situação problema (como dentro da plataforma), o que há para estudar e as áreas. No celular a
// `capa` vem aqui, ao lado da situação, e encolhe e some quando o texto é aberto (e volta ao fechar), para ele usar a largura toda
export function ResumoDaUnidade({ unidade, capa, compacto = false }: { unidade: UnidadeDaPortada; capa?: ReactNode; compacto?: boolean }) {
  const [textoAberto, setTextoAberto] = useState(false);
  const { videos, artigos, questionarios } = unidade.conteudo;
  const itens = [
    { icone: PlayCircle, total: videos, nome: videos === 1 ? "video" : "videos" },
    { icone: BookOpen, total: artigos, nome: artigos === 1 ? "artículo" : "artículos" },
    { icone: ClipboardCheck, total: questionarios, nome: questionarios === 1 ? "cuestionario" : "cuestionarios" },
  ].filter((item) => item.total > 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        {capa && !unidade.situacao && <div className="entra-lado mx-auto">{capa}</div>}
        {capa && unidade.situacao && (
          <div className="capa-recolhe shrink-0" data-fora={textoAberto} aria-hidden={textoAberto}>
            <div className="entra-lado mt-4">{capa}</div>
          </div>
        )}
        {unidade.situacao && (
          <div className="flex min-w-0 flex-1 flex-col">
            {MARCA.recursos.situacaoProblema
              ? <SituacionProblema texto={unidade.situacao} compacto={Boolean(capa)} onAlternar={setTextoAberto} />
              : <p className="entra text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{textoSemHtml(unidade.situacao)}</p>}
          </div>
        )}
      </div>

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
        <ul className={compacto ? "grid grid-cols-4 gap-x-2 gap-y-3 pt-1" : "flex flex-wrap justify-center gap-4 pt-1 md:justify-start"}>
          {unidade.areas.map((area, i) => (
            <li key={area.id} className={`entra flex flex-col items-center gap-1 text-center ${compacto ? "min-w-0" : "w-24"}`} style={cascata(3 + i)}>
              <span className="bolha-vazio mb-0.5" style={{ animationDelay: `${i * 0.5}s` }}>
                <EsferaDaMateria nome={area.nome} cor={area.cor ?? "var(--accent)"} ativa={area.temas > 0} media={compacto} />
              </span>
              <span className={`line-clamp-2 font-semibold leading-tight ${compacto ? "text-[11px]" : "text-xs"}`} style={{ color: area.temas > 0 ? "var(--text-primary)" : "var(--text-muted)" }}>
                {area.nome}
              </span>
              <span className={compacto ? "text-[10px]" : "text-[11px]"} style={{ color: "var(--text-muted)" }}>
                {area.temas === 0 ? "próximamente" : `${area.temas} ${nomeDoNivel("topico", { quantidade: area.temas, minusculo: true })}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
