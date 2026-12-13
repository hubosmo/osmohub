"use client";

import { useState } from "react";
import Link from "next/link";
import { HelpCircle, Search } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";
import { cascata } from "@/lib/motion";
import { nomeDoNivel } from "@/lib/brand";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

type Filtros = { curso: string; up: string; area: string };
const SEM_FILTRO: Filtros = { curso: "", up: "", area: "" };

const unicos = (valores: string[]) => [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));

export function CuestionariosLista({ cuestionarios, resumos }: {
  cuestionarios: Cuestionario[];
  resumos: Record<string, ResumoTentativas>;
}) {
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTRO);
  const [busca, setBusca] = useState("");

  const temas = cuestionarios.flatMap((c) => c.temas);
  const cursos = unicos(temas.map((t) => t.curso));
  const ups = unicos(temas.filter((t) => !filtros.curso || t.curso === filtros.curso).map((t) => t.up));
  const areas = unicos(
    temas
      .filter((t) => (!filtros.curso || t.curso === filtros.curso) && (!filtros.up || t.up === filtros.up))
      .map((t) => t.area),
  );

  const termo = busca.trim().toLowerCase();
  // Um questionário ligado a vários temas aparece se algum deles combina com os três filtros
  const filtrados = cuestionarios.filter(
    (c) =>
      c.temas.some(
        (t) => (!filtros.curso || t.curso === filtros.curso) && (!filtros.up || t.up === filtros.up) && (!filtros.area || t.area === filtros.area),
      ) && (!termo || c.titulo.toLowerCase().includes(termo) || c.temas.some((t) => t.titulo.toLowerCase().includes(termo))),
  );

  function limpar() {
    setFiltros(SEM_FILTRO);
    setBusca("");
  }

  if (cuestionarios.length === 0) {
    return <EstadoVazio selo={["muy", "pronto"]} icone={HelpCircle} texto="Estamos preparando los cuestionarios para que pongas a prueba lo que estudias." />;
  }

  return (
    <>
      <div className="relative mb-4">
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cuestionario o tema..."
          aria-label="Buscar cuestionario o tema"
          className="canto-pilula w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-[var(--accent)]"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-primary)" }}
        />
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: "var(--text-muted)" }} />
      </div>

      <div className="flex flex-col gap-2 mb-6">
        <Filtro rotulo={nomeDoNivel("curso")} opcoes={cursos} valor={filtros.curso} onMudar={(curso) => setFiltros({ curso, up: "", area: "" })} />
        <Filtro rotulo={nomeDoNivel("disciplina")} opcoes={ups} valor={filtros.up} onMudar={(up) => setFiltros({ ...filtros, up, area: "" })} />
        <Filtro rotulo={nomeDoNivel("area")} opcoes={areas} valor={filtros.area} onMudar={(area) => setFiltros({ ...filtros, area })} />
      </div>

      {filtrados.length === 0 ? (
        <EstadoVazio
          selo={["sin", "resultados"]} icone={Search}
          texto="No encontramos cuestionarios con esos filtros."
          acao={<button type="button" onClick={limpar} className={CLASSE_ACAO_VAZIO}>Limpiar filtros</button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtrados.map((c, i) => <CuestionarioCard key={c.id} cuestionario={c} resumo={resumos[c.id]} ordem={i} />)}
        </div>
      )}
    </>
  );
}

// Uma fileira de pílulas; com uma opção só não há o que filtrar
function Filtro({ rotulo, opcoes, valor, onMudar }: { rotulo: string; opcoes: string[]; valor: string; onMudar: (v: string) => void }) {
  if (opcoes.length < 2) return null;
  return (
    <div role="group" aria-label={rotulo} className="flex items-center gap-2 overflow-x-auto scrollbar-none">
      <span aria-hidden="true" className="w-20 shrink-0 text-xs" style={{ color: "var(--text-muted)" }}>{rotulo}</span>
      {["", ...opcoes].map((opcao) => {
        const ativo = opcao === valor;
        return (
          <button
            key={opcao || "todas"}
            type="button"
            onClick={() => onMudar(opcao)}
            aria-pressed={ativo}
            className="canto-pilula shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
            style={{
              borderColor: ativo ? "var(--accent)" : "var(--border)",
              backgroundColor: ativo ? "var(--accent)" : "var(--bg-elevated)",
              color: ativo ? "white" : "var(--text-secondary)",
            }}
          >
            {opcao || "Ver todo"}
          </button>
        );
      })}
    </div>
  );
}

function CuestionarioCard({ cuestionario, resumo, ordem }: { cuestionario: Cuestionario; resumo?: ResumoTentativas; ordem: number }) {
  const [tema] = cuestionario.temas;
  const cor = tema.cor ?? "var(--accent)";
  const aprovado = resumo && resumo.melhor >= PONTUACAO_APROVACAO;
  const outros = cuestionario.temas.length - 1;

  return (
    <Link
      href={`/cuestionarios/${cuestionario.id}`}
      data-som="cartao"
      className="entra group flex overflow-hidden rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]"
      style={{ ...VIDRO_FOSCO, ...cascata(ordem) }}
    >
      <div
        className="relative flex w-24 shrink-0 items-center justify-center overflow-hidden"
        style={{ backgroundColor: `color-mix(in srgb, ${cor} 18%, var(--bg-elevated))` }}
      >
        {cuestionario.capa_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
          <img src={cuestionario.capa_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <HelpCircle className="h-8 w-8" style={{ color: cor }} aria-hidden="true" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
            {tema.up} · {tema.area}{outros > 0 ? ` · +${outros}` : ""}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
            {cuestionario.titulo}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span style={{ color: "var(--text-secondary)" }}>
            {cuestionario._count.questoes} pregunta{cuestionario._count.questoes !== 1 ? "s" : ""}
          </span>
          <span
            className="shrink-0 rounded-full border px-2 py-0.5 font-semibold tabular-nums"
            style={{
              borderColor: aprovado ? "var(--success)" : "var(--border)",
              color: aprovado ? "var(--success)" : "var(--text-secondary)",
            }}
          >
            {resumo ? `Mejor: ${resumo.melhor} %` : "Pendiente"}
          </span>
        </div>
      </div>
    </Link>
  );
}
