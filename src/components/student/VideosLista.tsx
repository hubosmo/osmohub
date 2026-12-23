"use client";

import { useState } from "react";
import { ChevronDown, PlayCircle, Search } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { Pildora } from "@/components/ui/Pildora";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";
import { BolhasDeMateria } from "@/components/student/BolhasDeMateria";
import { VideoCard } from "@/components/student/VideoCard";
import { useLocalStorageValue } from "@/hooks/useStoredValue";
import { corValida, nomeDoNivel } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import { cascata } from "@/lib/motion";
import { duracaoTotal, ordenarVideosPorRuta } from "@/lib/videos-ruta";
import type { VideoItem } from "@/lib/db/videos";

// Vídeos que cada grupo «UP · materia» mostra antes do «Ver más» (3 fileiras no computador)
const LIMITE_DO_GRUPO = 6;
type Estado = "todos" | "sin-ver" | "vistos";
const unicos = (valores: string[]) => [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));

export function VideosLista({ videos, asistidos, posiciones = {} }: { videos: VideoItem[]; asistidos: string[]; posiciones?: Record<string, number> }) {
  const vistos = new Set(asistidos);
  const [materias, setMaterias] = useState<string[]>([]);
  const [estado, setEstado] = useState<Estado>("todos");
  const [busca, setBusca] = useState("");
  const [abertos, setAbertos] = useState<ReadonlySet<string>>(new Set());
  // A UP escolhida fica guardada no aparelho; só vale se ainda existir (e, no servidor, começa vazia)
  const [upGuardada, guardarUp] = useLocalStorageValue("videos:up");
  const up = videos.some((v) => v.up === upGuardada) ? (upGuardada ?? "") : "";

  const ups = unicos(videos.map((v) => v.up));
  const nomesDeMateria = unicos(videos.filter((v) => !up || v.up === up).map((v) => v.area));
  const bolhas = nomesDeMateria.map((nome) => {
    const cor = corValida(videos.find((v) => v.area === nome)?.cor);
    return { nome, cor: cor ? corLegivel(cor) : "var(--accent)" };
  });
  const materiasValidas = materias.filter((m) => nomesDeMateria.includes(m));

  const termo = busca.trim().toLowerCase();
  const filtrados = ordenarVideosPorRuta(videos).filter(
    (v) =>
      (!up || v.up === up) &&
      (materiasValidas.length === 0 || materiasValidas.includes(v.area)) &&
      (estado === "todos" || (estado === "vistos") === vistos.has(v.id)) &&
      (!termo || v.titulo.toLowerCase().includes(termo) || v.tema.toLowerCase().includes(termo)),
  );

  const grupos = new Map<string, VideoItem[]>();
  for (const v of filtrados) grupos.set(`${v.up} · ${v.area}`, [...(grupos.get(`${v.up} · ${v.area}`) ?? []), v]);
  const ordenados = [...grupos].sort(([a], [b]) => a.localeCompare(b, "es", { numeric: true }));

  const totalSeg = filtrados.reduce((s, v) => s + (v.duracao ?? 0), 0);
  const resumo = `${filtrados.length} video${filtrados.length !== 1 ? "s" : ""}${totalSeg > 0 ? ` · ${duracaoTotal(totalSeg)}` : ""} · ${filtrados.filter((v) => vistos.has(v.id)).length} visto${filtrados.filter((v) => vistos.has(v.id)).length !== 1 ? "s" : ""}`;

  function limpar() {
    setMaterias([]);
    setEstado("todos");
    setBusca("");
    guardarUp("");
  }

  function alternarGrupo(grupo: string) {
    setAbertos((atuais) => {
      const proximos = new Set(atuais);
      if (!proximos.delete(grupo)) proximos.add(grupo);
      return proximos;
    });
  }

  if (videos.length === 0) {
    return <EstadoVazio selo={["muy", "pronto"]} icone={PlayCircle} texto="Estamos preparando los videos para que los mires sin pasar por todo el tema." />;
  }

  return (
    <>
      <section className="sombra-cartao entra mb-4 rounded-2xl border border-[var(--border)] p-4" style={{ ...VIDRO_FOSCO, ...cascata(3) }} aria-label="Filtros de videos">
        {ups.length > 1 && (
          <div role="group" aria-label={nomeDoNivel("disciplina")} className="flex flex-wrap gap-1.5">
            <Pildora activa={!up} onClick={() => { guardarUp(""); setMaterias([]); }}>Todas</Pildora>
            {ups.map((u) => <Pildora key={u} activa={up === u} onClick={() => { guardarUp(u); setMaterias([]); }}>{u}</Pildora>)}
          </div>
        )}
        <BolhasDeMateria materias={bolhas} marcadas={materiasValidas} onMudar={setMaterias} rotulo="Materias de los videos" />
        <div role="group" aria-label="Estado" className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3">
          <Pildora activa={estado === "todos"} onClick={() => setEstado("todos")}>Todos</Pildora>
          <Pildora activa={estado === "sin-ver"} onClick={() => setEstado("sin-ver")}>Sin ver</Pildora>
          <Pildora activa={estado === "vistos"} onClick={() => setEstado("vistos")}>Vistos</Pildora>
          <span className="ml-auto text-xs" style={{ color: "var(--text-secondary)" }} aria-live="polite">{resumo}</span>
        </div>
      </section>

      <label className="busca-campo canto-pilula entra mb-4 flex items-center gap-3 rounded-lg px-4" style={{ backgroundColor: "var(--bg-surface)", ...cascata(4) }}>
        <Search className="pointer-events-none h-4 w-4 shrink-0" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar video o tema..."
          aria-label="Buscar video o tema"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
          style={{ color: "var(--text-primary)" }}
        />
      </label>

      {filtrados.length === 0 ? (
        <EstadoVazio
          selo={["sin", "resultados"]} icone={Search}
          texto="No encontramos videos con esos filtros."
          acao={<button type="button" onClick={limpar} className={CLASSE_ACAO_VAZIO}>Limpiar filtros</button>}
        />
      ) : (
        ordenados.map(([grupo, lista], g) => {
          // Na busca aparece tudo que combina; sem busca, cada grupo mostra os primeiros e abre com «Ver más»
          const todos = !!termo || abertos.has(grupo);
          const visiveis = todos ? lista : lista.slice(0, LIMITE_DO_GRUPO);
          return (
            <section key={grupo} className="mb-6">
              <h2 className="entra mb-2 flex items-baseline justify-between gap-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)", ...cascata(5 + g) }}>
                <span>{grupo}</span>
                <span className="text-[11px] font-semibold normal-case tracking-normal">
                  {lista.length} video{lista.length !== 1 ? "s" : ""}
                </span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visiveis.map((v, i) => <VideoCard key={v.id} video={v} visto={vistos.has(v.id)} posicion={posiciones[v.id]} ordem={6 + g + i} />)}
              </div>
              {!termo && lista.length > LIMITE_DO_GRUPO && (
                <button
                  type="button"
                  data-som="clique"
                  aria-expanded={abertos.has(grupo)}
                  onClick={() => alternarGrupo(grupo)}
                  className="mx-auto mt-3 flex cursor-pointer items-center gap-1 text-xs font-semibold"
                  style={{ color: "var(--accent)" }}
                >
                  {abertos.has(grupo) ? "Ver menos" : `Ver más (${lista.length - LIMITE_DO_GRUPO})`}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${abertos.has(grupo) ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              )}
            </section>
          );
        })
      )}
    </>
  );
}
