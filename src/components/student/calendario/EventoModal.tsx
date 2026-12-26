"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlturaSuave } from "@/components/ui/AlturaSuave";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { CampoFecha } from "@/components/student/calendario/CampoFecha";
import { useTheme } from "@/components/providers/ThemeProvider";
import { SelectorDeUps } from "@/components/student/calendario/SelectorDeUps";
import { eliminarEventoAction, guardarEventoAction } from "@/lib/actions/calendario";
import { DIAS_PADRAO, TIPOS_EVENTO, tipoDoEvento, type DadosEvento, type Evento } from "@/lib/calendario";
import type { CursoComUps } from "@/lib/db/calendario";

const CAMPO = "w-full min-w-0 rounded-full border px-4 py-2 text-sm";
const COR = { borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" };
const ROTULO = "flex flex-col gap-1 text-xs font-semibold";

// Quem abre passa `key` diferente a cada data: o formulário começa sempre do que recebeu
export function EventoModal({ aberto, evento, fechaInicial, hoje, cursos, querPlano, onClose }: { aberto: boolean; evento: Evento | null; fechaInicial: string; hoje: string; cursos: CursoComUps[]; querPlano?: boolean; onClose: () => void }) {
  // Para as listas que o navegador desenha (tipo e hora) seguirem o tema
  const { theme } = useTheme();
  const [dados, setDados] = useState<DadosEvento>(evento
    ? { ...evento, diasSemana: evento.diasSemana.length ? evento.diasSemana : DIAS_PADRAO }
    : { tipo: "parcial", titulo: "", fecha: fechaInicial, hora: null, upIds: [], diasSemana: DIAS_PADRAO, enfasis: [] });
  const [erro, setErro] = useState("");
  // Em parcial e final o aluno escolhe: só marcar a data, ou criar o plano
  const [comPlano, setComPlano] = useState(querPlano ?? (evento ? evento.upIds.length > 0 : true));
  const [confirmar, setConfirmar] = useState(false);
  // A hora fica escondida: o seletor costuma preencher a hora atual sem o aluno querer
  const [comHora, setComHora] = useState(Boolean(evento?.hora));
  const [guardando, guardar] = useTransition();
  const [apagando, apagar] = useTransition();
  const router = useRouter();
  const ocupado = guardando || apagando;
  const mudar = (parte: Partial<DadosEvento>) => { setDados((d) => ({ ...d, ...parte })); setErro(""); };
  const conPlan = tipoDoEvento(dados.tipo).conPlan;

  function terminar(r: { error?: string }, aviso: string) {
    if (r.error) { setErro(r.error); return; }
    toast.success(aviso);
    router.refresh();
    onClose();
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (ocupado) return;
    const plano = conPlan && comPlano;
    if (plano && !dados.upIds.length) { setErro("Elige qué entra en el plan, o toca «Solo agendar»."); return; }
    // Área de uma UP que saiu da seleção não fica guardada
    const areas = new Set(cursos.flatMap((c) => c.ups).filter((u) => dados.upIds.includes(u.id)).flatMap((u) => u.areas));
    const envio = plano ? { ...dados, enfasis: dados.enfasis.filter((a) => areas.has(a)) } : { ...dados, upIds: [], diasSemana: [], enfasis: [] };
    guardar(async () => terminar(await guardarEventoAction(envio, evento?.id ?? null), "Fecha guardada"));
  }

  return (
    <Modal open={aberto} onClose={() => { if (!ocupado) onClose(); }} label={evento ? "Editar fecha" : "Agregar fecha"} maxWidth="max-w-lg" panelClassName="overflow-hidden">
      <form onSubmit={enviar} className="rolagem-sistema max-h-[90vh] overflow-y-auto" style={{ colorScheme: theme === "dark" ? "dark" : "light" }}>
        <AlturaSuave>
          <div className="flex flex-col gap-4 p-5">
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{evento ? "Editar fecha" : "Agregar fecha"}</h2>
            <label className={ROTULO} style={{ color: "var(--text-secondary)" }}>
              Tipo
              <select value={dados.tipo} onChange={(e) => mudar({ tipo: e.target.value as DadosEvento["tipo"] })} className={CAMPO} style={COR}>
                {TIPOS_EVENTO.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </label>
            <label className={ROTULO} style={{ color: "var(--text-secondary)" }}>
              Nombre (opcional)
              <input value={dados.titulo} maxLength={80} placeholder={`Ej.: Primer ${tipoDoEvento(dados.tipo).nome.toLowerCase()}`} onChange={(e) => mudar({ titulo: e.target.value })} className={CAMPO} style={COR} />
            </label>
            <CampoFecha valor={dados.fecha} hoje={hoje} onChange={(fecha) => mudar({ fecha })} />
            {comHora ? (
              <div className={ROTULO} style={{ color: "var(--text-secondary)" }}>
                <span className="flex justify-between">
                  <label htmlFor="hora-evento">Hora</label>
                  <button type="button" onClick={() => { setComHora(false); mudar({ hora: null }); }} className="cursor-pointer underline underline-offset-2">Quitar</button>
                </span>
                <input id="hora-evento" type="time" value={dados.hora ?? ""} onChange={(e) => mudar({ hora: e.target.value || null })} className={CAMPO} style={COR} />
              </div>
            ) : (
              <button type="button" onClick={() => setComHora(true)} className="-mt-2 w-fit cursor-pointer py-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>
                + Agregar hora
              </button>
            )}
            {conPlan && (
              <div className="grid grid-cols-2 gap-1 rounded-full p-1" style={{ backgroundColor: "var(--bg-elevated)" }}>
                {([[false, "Solo agendar"], [true, "Crear plan de estudio"]] as const).map(([valor, nome]) => (
                  <button key={nome} type="button" aria-pressed={comPlano === valor} onClick={() => { setComPlano(valor); setErro(""); }} className="cursor-pointer rounded-full px-2 py-2 text-xs font-semibold transition-colors" style={{ backgroundColor: comPlano === valor ? "var(--accent)" : "transparent", color: comPlano === valor ? "white" : "var(--text-secondary)" }}>
                    {nome}
                  </button>
                ))}
              </div>
            )}
            {conPlan && comPlano && <SelectorDeUps cursos={cursos} upIds={dados.upIds} diasSemana={dados.diasSemana} enfasis={dados.enfasis} onChange={mudar} />}
            {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <LoadingButton variant="secondary" onClick={onClose} disabled={ocupado} className="py-2.5">Cancelar</LoadingButton>
              <LoadingButton type="submit" loading={guardando} loadingText="Guardando…" disabled={apagando} className="py-2.5">Guardar</LoadingButton>
            </div>
            {evento && (
              <button type="button" disabled={ocupado} onClick={() => (confirmar ? apagar(async () => terminar(await eliminarEventoAction(evento.id), "Fecha eliminada")) : setConfirmar(true))} className="mx-auto w-fit cursor-pointer text-xs font-semibold underline underline-offset-2 disabled:opacity-50" style={{ color: "var(--error)" }}>
                {apagando ? "Eliminando…" : confirmar ? "Toca de nuevo para eliminar" : "Eliminar fecha"}
              </button>
            )}
          </div>
        </AlturaSuave>
      </form>
    </Modal>
  );
}
