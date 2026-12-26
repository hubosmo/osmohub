import { useState } from "react";
import { AlturaSuave } from "@/components/ui/AlturaSuave";
import { FilaDeEvento } from "@/components/student/calendario/FilaDeEvento";
import { QuadroData } from "@/components/student/calendario/QuadroData";
import { diasHasta, faltaPara, fechaCorta, somarDias, type Evento } from "@/lib/calendario";

const DIAS_A_VISTA = 3; // o resto fica atrás de «Ver más», para o card não crescer sem parar
// Aberta por inteiro, rola por dentro do card
const ROLAGEM = "rolagem-sistema max-h-[22rem] overflow-y-auto pr-1";
// Até onde vai «Lo que viene», em dias a contar de hoje
const FILTROS = [{ id: "semana", nome: "Semana", dias: 6 }, { id: "mes", nome: "Mes", dias: 30 }, { id: "todo", nome: "Todo", dias: null }] as const;
const TITULO = "text-xs font-bold uppercase tracking-widest";

interface Props {
  eventos: Evento[];
  hoje: string;
  comCard: Record<string, unknown>; // parciais que já têm card de plano na página
  onAbrir: (e: Evento) => void;
}

// Um bloco por dia: a data uma vez só, com tudo o que há nela
function Dia({ fecha, doDia, hoje, comCard, onAbrir }: { fecha: string; doDia: Evento[] } & Omit<Props, "eventos">) {
  const dias = diasHasta(fecha, hoje);
  const urgente = dias === 0 || dias === 1;
  return (
    <li className={`flex items-start gap-3 py-2 ${doDia.every((e) => e.id in comCard) ? "hidden lg:flex" : ""}`}>
      <QuadroData fecha={fecha} urgente={urgente} />
      <div className="min-w-0 flex-1">
        <p className={`px-2 ${TITULO}`} style={{ color: urgente ? "var(--accent)" : "var(--text-muted)" }}>
          {dias <= 0 ? fechaCorta(fecha) : faltaPara(dias)}
        </p>
        <ul>
          {doDia.map((e) => <li key={e.id} className={e.id in comCard ? "hidden lg:block" : undefined}><FilaDeEvento evento={e} onAbrir={onAbrir} /></li>)}
        </ul>
      </div>
    </li>
  );
}

export function ListaDeFechas({ eventos, hoje, comCard, onAbrir }: Props) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["id"]>("semana");
  const [todas, setTodas] = useState(false);
  const [verPassadas, setVerPassadas] = useState(false);
  const alcance = FILTROS.find((f) => f.id === filtro)?.dias ?? null;
  const ate = alcance === null ? null : somarDias(hoje, alcance);

  const deHoje = eventos.filter((e) => e.fecha === hoje);
  const proximas = eventos.filter((e) => e.fecha > hoje && (!ate || e.fecha <= ate));
  const passadas = eventos.filter((e) => e.fecha < hoje).reverse();
  const dias = [...new Set(proximas.map((e) => e.fecha))];
  const escondidas = proximas.filter((e) => dias.indexOf(e.fecha) >= DIAS_A_VISTA).length;

  const porDia = (lista: Evento[]) => (
    <ul className="divide-y divide-[var(--border)]">
      {[...new Set(lista.map((e) => e.fecha))].map((fecha) => <Dia key={fecha} fecha={fecha} doDia={lista.filter((e) => e.fecha === fecha)} hoje={hoje} comCard={comCard} onAbrir={onAbrir} />)}
    </ul>
  );
  const vazio = (texto: string) => <p className="px-2 py-2 text-sm" style={{ color: "var(--text-muted)" }}>{texto}</p>;
  const alternar = "mt-2 w-full cursor-pointer py-1 text-xs font-semibold";

  return (
    <>
      <h2 className={TITULO} style={{ color: "var(--text-muted)" }}>Hoy</h2>
      {deHoje.length ? porDia(deHoje) : vazio("No tienes nada agendado para hoy.")}

      <div className="mb-1 mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: "var(--border)" }}>
        <h2 className={TITULO} style={{ color: "var(--text-muted)" }}>Lo que viene</h2>
        <div role="group" aria-label="Hasta cuándo ver" className="flex gap-1 rounded-full p-1" style={{ backgroundColor: "var(--bg-elevated)" }}>
          {FILTROS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => { setFiltro(f.id); setTodas(false); }} className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors" style={{ backgroundColor: filtro === f.id ? "var(--accent)" : "transparent", color: filtro === f.id ? "white" : "var(--text-secondary)" }}>
              {f.nome}
            </button>
          ))}
        </div>
      </div>
      <AlturaSuave>
        <div key={filtro} className="entra">
          {proximas.length ? (
            <div className={todas ? ROLAGEM : undefined}>{porDia(todas ? proximas : proximas.filter((e) => dias.indexOf(e.fecha) < DIAS_A_VISTA))}</div>
          ) : vazio(filtro === "semana" ? "Nada más en los próximos 7 días." : filtro === "mes" ? "Nada más en los próximos 30 días." : "No tienes fechas próximas.")}
          {escondidas > 0 && (
            <button type="button" onClick={() => setTodas((t) => !t)} aria-expanded={todas} className={alternar} style={{ color: "var(--accent)" }}>
              {todas ? "Ver menos" : `Ver ${escondidas} ${escondidas === 1 ? "fecha" : "fechas"} más`}
            </button>
          )}
        </div>
      </AlturaSuave>

      {passadas.length > 0 && (
        <AlturaSuave>
          <button type="button" onClick={() => setVerPassadas((v) => !v)} aria-expanded={verPassadas} className="mt-2 cursor-pointer px-2 py-1 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            Fechas anteriores ({passadas.length}) {verPassadas ? "▴" : "▾"}
          </button>
          {verPassadas && <div className={ROLAGEM}>{porDia(passadas)}</div>}
        </AlturaSuave>
      )}
    </>
  );
}
