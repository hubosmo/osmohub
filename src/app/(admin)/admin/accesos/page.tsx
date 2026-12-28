import Link from "next/link";
import { notFound } from "next/navigation";
import { Users } from "lucide-react";
import { BotonDarAcceso } from "@/components/admin/accesos/BotonDarAcceso";
import { FiltrosAccesos } from "@/components/admin/accesos/FiltrosAccesos";
import { ListaDeAccesos } from "@/components/admin/accesos/ListaDeAccesos";
import { enlaceAccesos } from "@/components/admin/accesos/enlace";
import { diaNaArgentina } from "@/lib/accesos";
import { MARCA } from "@/lib/brand";
import { listarCursosParaAcesso } from "@/lib/db/accesos";
import { FILTROS_ACCESO, POR_PAGINA, painelAccesos, type FiltroAcceso } from "@/lib/db/accesos-lista";

export const metadata = { title: "Accesos" };

type Busca = { filtro?: string; q?: string; mostrar?: string };

export default async function AccesosPage({ searchParams }: { searchParams: Promise<Busca> }) {
  if (!MARCA.recursos.controleDeAcesso) notFound();
  const pedido = await searchParams;
  const filtro: FiltroAcceso = FILTROS_ACCESO.includes(pedido.filtro as FiltroAcceso) ? (pedido.filtro as FiltroAcceso) : "todos";
  const busca = (pedido.q ?? "").slice(0, 100);
  const mostrar = Math.min(Math.max(Number(pedido.mostrar) || POR_PAGINA, POR_PAGINA), 2000);

  const [cursos, painel] = await Promise.all([listarCursosParaAcesso(), painelAccesos(filtro, busca, mostrar)]);
  const hoy = diaNaArgentina(new Date());
  const semNenhum = painel.contagem.todos === 0 && !busca;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold md:text-2xl" style={{ color: "var(--text-primary)" }}>Accesos</h1>
          <p className="mt-0.5 text-sm" style={{ color: "var(--text-muted)" }}>
            {painel.contagem.activos} {painel.contagem.activos === 1 ? "alumno activo" : "alumnos activos"} · {painel.contagem.todos} en total
          </p>
        </div>
        <BotonDarAcceso cursos={cursos} hoy={hoy} />
      </div>

      {semNenhum ? (
        <div className="flex flex-col items-center gap-3 rounded-xl p-12 text-center" style={{ border: "1px dashed var(--border)", backgroundColor: "var(--bg-surface)" }}>
          <Users className="h-10 w-10" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Aún no diste acceso a ningún alumno.</p>
        </div>
      ) : (
        <>
          <FiltrosAccesos filtro={filtro} busca={busca} contagem={painel.contagem} />
          {painel.alunos.length === 0 ? (
            <p className="rounded-xl py-8 text-center text-sm" style={{ color: "var(--text-muted)", border: "1px dashed var(--border)" }}>Ningún alumno coincide.</p>
          ) : (
            <ListaDeAccesos alunos={painel.alunos} hoy={hoy} />
          )}
          <div className="flex flex-col items-center gap-2 pb-4">
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Mostrando {painel.alunos.length} de {painel.total}</p>
            {painel.alunos.length < painel.total && (
              <Link
                href={enlaceAccesos(filtro, busca, mostrar + POR_PAGINA)}
                scroll={false}
                className="btn-capa rounded-lg px-5 py-2 text-sm font-semibold"
                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)", backgroundColor: "var(--bg-surface)" }}
              >
                Cargar más
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
