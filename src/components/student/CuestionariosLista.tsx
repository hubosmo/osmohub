"use client";

import { useState } from "react";
import Link from "next/link";
import { HelpCircle, Search } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";
import { cascata } from "@/lib/motion";
import { PracticaArmador } from "@/components/student/PracticaArmador";
import { PortadaMateria } from "@/components/student/PortadaMateria";
import { BolhaNota } from "@/components/student/QuizResultadoVisual";
import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA, corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import { SIN_FILTRO, filtrarPorTema, temaCoincide, type FiltroPractica } from "@/lib/practica";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

export function CuestionariosLista({ cuestionarios, resumos }: {
  cuestionarios: Cuestionario[];
  resumos: Record<string, ResumoTentativas>;
}) {
  const [filtro, setFiltro] = useState<FiltroPractica>(SIN_FILTRO);
  const [busca, setBusca] = useState("");

  const termo = busca.trim().toLowerCase();
  const filtrados = filtrarPorTema(cuestionarios, filtro).filter(
    (c) => !termo || c.titulo.toLowerCase().includes(termo) || c.temas.some((t) => t.titulo.toLowerCase().includes(termo)),
  );

  // Grupos «UP · matéria», pelo primeiro tema que combina com o filtro
  const grupos = new Map<string, Cuestionario[]>();
  for (const c of filtrados) {
    const tema = c.temas.find((t) => temaCoincide(t, filtro)) ?? c.temas[0];
    const clave = `${tema.up} · ${tema.area}`;
    grupos.set(clave, [...(grupos.get(clave) ?? []), c]);
  }
  const ordenados = [...grupos].sort(([a], [b]) => a.localeCompare(b, "es", { numeric: true }));

  function limpar() {
    setFiltro(SIN_FILTRO);
    setBusca("");
  }

  if (cuestionarios.length === 0) {
    return <EstadoVazio selo={["muy", "pronto"]} icone={HelpCircle} texto="Estamos preparando los cuestionarios para que pongas a prueba lo que estudias." />;
  }

  return (
    <>
      <PracticaArmador cuestionarios={cuestionarios} filtro={filtro} onFiltro={setFiltro} />

      {/* .busca-campo: o mesmo contorno de luz da busca do início quando o campo está selecionado */}
      <label className="busca-campo canto-pilula entra mb-4 flex items-center gap-3 rounded-lg px-4" style={{ backgroundColor: "var(--bg-surface)", ...cascata(3) }}>
        <Search className="h-4 w-4 shrink-0 pointer-events-none" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cuestionario o tema..."
          aria-label="Buscar cuestionario o tema"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
          style={{ color: "var(--text-primary)" }}
        />
      </label>

      {filtrados.length === 0 ? (
        <EstadoVazio
          selo={["sin", "resultados"]} icone={Search}
          texto="No encontramos cuestionarios con esos filtros."
          acao={<button type="button" onClick={limpar} className={CLASSE_ACAO_VAZIO}>Limpiar filtros</button>}
        />
      ) : (
        ordenados.map(([grupo, lista], g) => (
          <section key={grupo} className="mb-6">
            <h2 className="entra mb-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)", ...cascata(4 + g) }}>{grupo}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {lista.map((c, i) => <CuestionarioCard key={c.id} cuestionario={c} resumo={resumos[c.id]} ordem={5 + g + i} />)}
            </div>
          </section>
        ))
      )}
    </>
  );
}

function CuestionarioCard({ cuestionario, resumo, ordem }: { cuestionario: Cuestionario; resumo?: ResumoTentativas; ordem: number }) {
  const [tema] = cuestionario.temas;
  const escolhida = corValida(tema.cor);
  const cor = escolhida ? corLegivel(escolhida) : "var(--accent)";
  const aprovado = !!resumo && resumo.melhor >= PONTUACAO_APROVACAO;
  const outros = cuestionario.temas.length - 1;
  // O tema costuma ter o mesmo nome do questionário: aí a linha mostra a UP, para não repetir
  const origem = tema.titulo === cuestionario.titulo ? tema.up : tema.titulo;

  return (
    <Link
      href={`/cuestionarios/${cuestionario.id}`}
      data-som="cartao"
      className="entra group flex overflow-hidden rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5"
      style={{ ...VIDRO_FOSCO, ...cascata(ordem) }}
    >
      <div className="relative flex w-24 shrink-0 items-end justify-center overflow-hidden">
        {cuestionario.capa_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
          <img src={cuestionario.capa_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <PortadaMateria materia={tema.area} cor={cor} centrada />
            <span className={`relative line-clamp-2 px-1 pb-2 text-center text-[11px] lowercase leading-tight text-white ${MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold"}`}>
              {tema.area}
            </span>
          </>
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-3 p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
            {origem}{outros > 0 ? ` · +${outros}` : ""}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
            {cuestionario.titulo}
          </p>
          <p className="mt-1.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            {cuestionario._count.questoes} pregunta{cuestionario._count.questoes !== 1 ? "s" : ""}
          </p>
        </div>
        <BolhaNota pct={resumo?.melhor ?? null} aprovado={aprovado} />
      </div>
    </Link>
  );
}
