"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { VIDRO_FOSCO, VIDRO_FOSCO_JANELA } from "@/components/ui/vidro-fosco";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { BolhasDeMateria } from "@/components/student/BolhasDeMateria";
import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA, corValida, nomeDoNivel } from "@/lib/brand";
import { cascata } from "@/lib/motion";
import { corLegivel } from "@/lib/cor";
import { CANTIDADES_PRACTICA, OPCIONES_TIEMPO, temaCoincide, filtrarPorTema, urlDePractica, type FiltroPractica } from "@/lib/practica";
import type { Cuestionario } from "@/lib/db/cuestionarios";

const unicos = (valores: string[]) => [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));

// Card «Arma tu práctica»: as bolhas escolhem matérias, a engrenagem abre o resto; o recorte também filtra a lista
export function PracticaArmador({ cuestionarios, filtro, onFiltro }: {
  cuestionarios: Cuestionario[];
  filtro: FiltroPractica;
  onFiltro: (f: FiltroPractica) => void;
}) {
  const router = useRouter();
  const [cantidad, setCantidad] = useState(CANTIDADES_PRACTICA[0]);
  const [minutos, setMinutos] = useState(10);
  const [abriendo, setAbriendo] = useState(false);
  const [configurando, setConfigurando] = useState(false);

  const temas = cuestionarios.flatMap((c) => c.temas);
  const cursos = unicos(temas.map((t) => t.curso));
  const ups = unicos(temas.filter((t) => temaCoincide(t, { ...filtro, up: "", materias: [] })).map((t) => t.up));
  const materias = unicos(temas.filter((t) => temaCoincide(t, { ...filtro, materias: [] })).map((t) => t.area));

  const disponibles = filtrarPorTema(cuestionarios, filtro).reduce((total, c) => total + c._count.questoes, 0);
  const preguntas = cantidad === 0 ? disponibles : Math.min(cantidad, disponibles);

  // Cada matéria com a sua cor, para as bolhas e o fundo do card
  const bolhas = materias.map((nome) => {
    const cor = corValida(temas.find((t) => t.area === nome)?.cor);
    return { nome, cor: cor ? corLegivel(cor) : "var(--accent)" };
  });
  // O card é de vidro, neutro; só ao escolher matérias um brilho da cor delas aparece no canto das bolhas
  const escolhidas = bolhas.filter((b) => filtro.materias.includes(b.nome)).map((b) => `color-mix(in srgb, ${b.cor} 18%, transparent)`);
  const brilho = escolhidas.length > 0 ? `radial-gradient(ellipse 65% 140% at 100% 0%, ${[...escolhidas, "transparent"].join(", ")})` : undefined;
  const recorte = [filtro.curso, filtro.up, ...filtro.materias].filter(Boolean).join(" · ") || "Todo el contenido";

  const comenzar = (
    <LoadingButton
      loading={abriendo}
      loadingText="Preparando…"
      disabled={preguntas === 0}
      onClick={() => { setAbriendo(true); router.push(urlDePractica(filtro, cantidad, minutos)); }}
    >
      Comenzar
    </LoadingButton>
  );
  const resumen = `${preguntas} pregunta${preguntas !== 1 ? "s" : ""} · ${minutos} min`;

  return (
    <>
      <section
        className="borda-luz entra mb-6 rounded-2xl border border-[var(--border)] p-4"
        style={{ ...VIDRO_FOSCO, backgroundImage: brilho, ...cascata(2) }}
        aria-labelledby="arma-practica"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="shrink-0">
            <h2
              id="arma-practica"
              className={`titulo-capa ${MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold"}`}
              style={{ fontSize: "1.5rem" }}
            >
              <span className="titulo-capa-cima"><span className="texto-reflexo">arma tu</span></span>{" "}
              <span className="titulo-capa-baixo"><span className="texto-reflexo">práctica</span></span>
            </h2>
            <p className="mt-2 text-xs" style={{ color: "var(--text-secondary)" }}>
              {bolhas.length <= 1 ? "Por ahora hay preguntas de una materia" : filtro.materias.length === 0 ? "Toca una materia para practicar solo esa" : "Toca otra para mezclarlas"}
            </p>
          </div>
          <div className="min-w-0">
            {/* Atalho de UP: o mesmo filtro do modal, à mão; escolher uma UP também recorta a lista de baixo */}
            {ups.length > 1 && (
              <div role="group" aria-label={nomeDoNivel("disciplina")} className="flex flex-wrap gap-1.5 px-1 sm:justify-end">
                <Pildora activa={!filtro.up} onClick={() => onFiltro({ ...filtro, up: "", materias: [] })}>Todas</Pildora>
                {ups.map((up) => (
                  <Pildora key={up} activa={filtro.up === up} onClick={() => onFiltro({ ...filtro, up, materias: [] })}>{up}</Pildora>
                ))}
              </div>
            )}
            <BolhasDeMateria materias={bolhas} marcadas={filtro.materias} onMudar={(m) => onFiltro({ ...filtro, materias: m })} />
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 border-t border-[var(--border)] pt-3 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 truncate text-xs" style={{ color: "var(--text-secondary)" }} aria-live="polite">
            <strong style={{ color: "var(--text-primary)" }}>{resumen}</strong> · {recorte}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfigurando(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent)] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
              aria-label="Configurar práctica"
              title="Configurar práctica"
            >
              <Settings className="h-4 w-4" />
            </button>
            <div className="flex-1 sm:w-40 sm:flex-none">{comenzar}</div>
          </div>
        </div>
      </section>

      {/* Fora do card: o vidro fosco prenderia a janela dentro dele */}
      <Modal
        open={configurando}
        onClose={() => setConfigurando(false)}
        label="Configurar práctica"
        maxWidth="max-w-lg"
        panelClassName="p-5"
        panelStyle={{ ...VIDRO_FOSCO_JANELA, maxHeight: "90dvh", overflowY: "auto" }}
      >
        <div className="mb-1 flex items-start justify-between gap-3">
          <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>Arma tu práctica</h3>
          <button type="button" onClick={() => setConfigurando(false)} aria-label="Cerrar" style={{ color: "var(--text-muted)" }}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 text-xs" style={{ color: "var(--text-muted)" }}>Elige qué repasar: juntamos las preguntas y las mezclamos.</p>

      <div className="flex flex-col gap-3">
        <Fila rotulo={nomeDoNivel("curso")}>
          <Pildora activa={!filtro.curso} onClick={() => onFiltro({ curso: "", up: "", materias: [] })}>Ver todo</Pildora>
          {cursos.map((curso) => (
            <Pildora key={curso} activa={filtro.curso === curso} onClick={() => onFiltro({ curso, up: "", materias: [] })}>{curso}</Pildora>
          ))}
        </Fila>
        <Fila rotulo={nomeDoNivel("disciplina")}>
          <Pildora activa={!filtro.up} onClick={() => onFiltro({ ...filtro, up: "", materias: [] })}>Ver todo</Pildora>
          {ups.map((up) => (
            <Pildora key={up} activa={filtro.up === up} onClick={() => onFiltro({ ...filtro, up, materias: [] })}>{up}</Pildora>
          ))}
        </Fila>
        <Fila rotulo="Preguntas">
          {CANTIDADES_PRACTICA.map((n) => (
            <Pildora key={n} activa={cantidad === n} onClick={() => setCantidad(n)}>{n === 0 ? "Todas" : n}</Pildora>
          ))}
        </Fila>
        <Fila rotulo="Tiempo">
          {OPCIONES_TIEMPO.map((opcion) => (
            <Pildora key={opcion.value} activa={minutos === opcion.value} onClick={() => setMinutos(opcion.value)}>{opcion.label}</Pildora>
          ))}
        </Fila>
      </div>

        <p className="mb-3 mt-4 border-t border-[var(--border)] pt-3 text-xs" style={{ color: "var(--text-secondary)" }}>
          <strong style={{ color: "var(--text-primary)" }}>{resumen}</strong>
          <span style={{ color: "var(--text-muted)" }}> · {disponibles} disponible{disponibles !== 1 ? "s" : ""}</span>
        </p>
        {comenzar}
      </Modal>
    </>
  );
}

function Fila({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={rotulo}>
      <p aria-hidden="true" className="mb-1.5 text-xs" style={{ color: "var(--text-muted)" }}>{rotulo}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Pildora({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className="canto-pilula shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
      style={{
        borderColor: activa ? "var(--accent)" : "var(--border)",
        backgroundColor: activa ? "var(--accent)" : "var(--bg-elevated)",
        color: activa ? "white" : "var(--text-secondary)",
      }}
    >
      {children}
    </button>
  );
}
