import { CardDoCalendario } from "@/components/student/calendario/CardDoCalendario";
import { SecaoDoPainel } from "@/components/student/SecaoDoPainel";
import { carregarPlanos, listarCursosComUps } from "@/lib/db/calendario";
import { diasHasta, hojeEnArgentina } from "@/lib/calendario";

const DIAS_DE_AVISO = 14;

// No painel: o que se aproxima e o que toca hoje, com atalho para o calendário (ADR 0047). Sem nada, não aparece.
export async function AvisoDoCalendario({ userId, className }: { userId: string; className: string }) {
  const hoje = hojeEnArgentina();
  const dados = await carregarPlanos(userId, hoje).catch((e) => {
    console.error("[aviso-calendario]", e instanceof Error ? e.message : e);
    return null;
  });
  if (!dados) return null;

  const futuras = dados.eventos.filter((e) => e.fecha >= hoje);
  if (!futuras.some((e) => diasHasta(e.fecha, hoje) <= DIAS_DE_AVISO || dados.planos[e.id])) return null;

  // Para o formulário que abre no próprio card
  const cursos = await listarCursosComUps().catch(() => []);

  return (
    <div className={className}>
      <SecaoDoPainel titulo="Tu calendario">
        <CardDoCalendario hoje={hoje} futuras={futuras} planos={dados.planos} cursos={cursos} />
      </SecaoDoPainel>
    </div>
  );
}
