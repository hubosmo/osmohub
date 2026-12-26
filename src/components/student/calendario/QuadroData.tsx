import { CalendarDays, FlaskConical, GraduationCap, MessagesSquare, PencilLine, Stethoscope, Users, type LucideIcon } from "lucide-react";
import { MESES, type TipoEvento } from "@/lib/calendario";

export const ICONES: Record<TipoEvento, LucideIcon> = {
  parcial: PencilLine, final: GraduationCap, laboratorio: FlaskConical, seminario: Users, practica: Stethoscope, tutoria: MessagesSquare, otro: CalendarDays,
};

// Dia e mês em destaque, no painel e na lista de datas. Hoje ou amanhã (`urgente`): em acento e tremendo ao entrar.
export function QuadroData({ fecha, urgente }: { fecha: string; urgente: boolean }) {
  return (
    <span className={`flex h-[72px] w-16 shrink-0 flex-col items-center justify-center rounded-xl border ${urgente ? "alerta-data" : ""}`} style={{ borderColor: urgente ? "var(--accent)" : "var(--border)", backgroundColor: urgente ? "var(--accent)" : "var(--bg-elevated)", color: urgente ? "white" : "var(--text-primary)" }}>
      <span className="text-2xl font-bold leading-none">{Number(fecha.slice(8))}</span>
      <span className="mt-1 text-[11px] font-bold uppercase tracking-wider">{MESES[Number(fecha.slice(5, 7)) - 1].slice(0, 3)}</span>
    </span>
  );
}

// Quantas datas há no dia, no canto do círculo do calendário (como o aviso de «Novedades»)
export function ContadorDoDia({ total }: { total: number }) {
  if (!total) return null;
  return (
    <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none text-white" style={{ backgroundColor: "var(--accent)" }}>
      {total > 9 ? "9+" : total}
    </span>
  );
}
