import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { BotaoAgendar } from "@/components/student/calendario/BotaoAgendar";
import { ICONES, QuadroData } from "@/components/student/calendario/QuadroData";
import { PlanoNoCard } from "@/components/student/calendario/PlanoNoCard";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { diasHasta, faltaPara, fechaCorta, tipoDoEvento, type Evento } from "@/lib/calendario";
import type { CursoComUps } from "@/lib/db/calendario";
import type { Plano } from "@/lib/plano-estudo";

const NO_DIA = 2; // o card mantém a altura com 1 ou com 20 datas

const BOTAO = "btn-capa inline-flex w-fit cursor-pointer items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold no-underline";
const CONTORNO = { borderColor: "var(--border)", color: "var(--text-primary)" };

const ehProva = (e: Evento) => tipoDoEvento(e.tipo).conPlan;

// A próxima data em destaque, o que vem depois em uma linha e, ao lado, o plano (ou o convite para criar um)
export function CardDoCalendario({ hoje, futuras, planos, cursos }: { hoje: string; futuras: Evento[]; planos: Record<string, Plano>; cursos: CursoComUps[] }) {
  const data = futuras[0].fecha;
  const dias = diasHasta(data, hoje);
  const urgente = dias <= 1;
  // No dia em destaque, parcial e final vêm primeiro
  const doDia = futuras.filter((e) => e.fecha === data).sort((a, b) => Number(ehProva(b)) - Number(ehProva(a)));
  const depois = futuras.filter((e) => e.fecha > data);
  // O parcial mais próximo não fica escondido atrás de datas menores
  const seguinte = depois.find(ehProva) ?? depois[0];
  const semPlano = futuras.find((e) => ehProva(e) && !planos[e.id]);
  const temPlano = Object.keys(planos).length > 0;

  return (
    <div className="grid gap-4 rounded-xl border border-[var(--border)] p-4 sm:p-5 lg:grid-cols-2" style={VIDRO_FOSCO}>
      <div className="flex min-w-0 flex-col justify-center gap-3">
        <div className="flex items-center gap-4">
          <QuadroData fecha={data} urgente={urgente} />
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest" style={{ color: urgente ? "var(--accent)" : "var(--text-muted)" }}>{dias === 0 ? "Hoy" : faltaPara(dias)}</p>
            <Link href="/plan-de-estudios" className="block no-underline hover:opacity-80">
            <ul className="flex flex-col gap-1">
              {doDia.slice(0, NO_DIA).map((e) => {
                const Icone = ICONES[e.tipo];
                return (
                  <li key={e.id} className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    <Icone className="h-4 w-4 shrink-0" style={{ color: ehProva(e) ? "var(--accent)" : "var(--text-muted)" }} aria-label={tipoDoEvento(e.tipo).nome} />
                    <span className="truncate">{e.titulo}</span>
                    {e.hora && <span className="shrink-0 text-xs font-normal" style={{ color: "var(--text-muted)" }}>{e.hora}</span>}
                  </li>
                );
              })}
            </ul>
            </Link>
            <div className="mt-2 flex flex-wrap gap-2">
              {doDia.length > NO_DIA && <Link href="/plan-de-estudios" className={BOTAO} style={CONTORNO}>Ver {doDia.length - NO_DIA} más</Link>}
              <BotaoAgendar hoje={hoje} cursos={cursos} querPlano={false} className={BOTAO} style={CONTORNO}><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Agendar</BotaoAgendar>
            </div>
          </div>
        </div>
        {seguinte && (
          <p className="truncate border-t pt-2 text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
            Después: {fechaCorta(seguinte.fecha)} · <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{seguinte.titulo}</span>
            {depois.length > 1 && ` · ${depois.length - 1} ${depois.length === 2 ? "fecha" : "fechas"} más`}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-1 border-t pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0" style={{ borderColor: "var(--border)" }}>
        {temPlano ? (
          <PlanoNoCard hoje={hoje} futuras={futuras} planos={planos} />
        ) : (
          <>
            <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{semPlano ? `Arma tu plan para ${semPlano.titulo}` : "¿Tienes un parcial cerca?"}</p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{semPlano ? "Elige lo que entra y repartimos los temas." : "Agéndalo y armamos tu plan de estudio."}</p>
          </>
        )}
        {temPlano ? (
          <Link href="/plan-de-estudios/planes" className="mt-1 inline-flex w-fit items-center gap-1 text-xs font-semibold no-underline" style={{ color: "var(--accent)" }}>
            Ver mi plan <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <BotaoAgendar hoje={hoje} cursos={cursos} evento={semPlano} querPlano className="btn-capa mt-2 inline-flex w-fit cursor-pointer items-center rounded-lg px-4 py-2 text-xs font-semibold text-white" style={{ backgroundColor: "var(--accent)" }}>Crear mi plan</BotaoAgendar>
        )}
      </div>
    </div>
  );
}
