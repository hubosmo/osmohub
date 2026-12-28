import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MARCA } from "@/lib/brand";
import { listarPagos } from "@/lib/db/pagos-lista";
import { POR_PAGINA_PAGOS, ROTULO_GRUPO, enlacePagos, lerFiltrosPago } from "@/lib/pagos-filtros";
import { FiltrosPagos } from "@/components/admin/pagos/FiltrosPagos";
import { TablaPagos } from "@/components/admin/pagos/TablaPagos";
import { dinero } from "@/components/admin/finanzas/formato";

export const metadata = { title: "Pagos" };

export default async function PagosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!MARCA.recursos.controleDeAcesso) notFound();
  const pedido = await searchParams;
  const filtros = lerFiltrosPago(pedido);
  const mostrar = Math.min(Math.max(Number(pedido.mostrar) || POR_PAGINA_PAGOS, POR_PAGINA_PAGOS), 5000);
  const lista = await listarPagos(filtros, mostrar);
  const rotuloSoma = filtros.grupo === "todos" ? "Aprobado" : ROTULO_GRUPO[filtros.grupo];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <div>
        <Link href="/admin/finanzas" className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Finanzas
        </Link>
        <h1 className="mt-1 text-xl font-bold md:text-2xl" style={{ color: "var(--text-primary)" }}>Pagos</h1>
        <p className="mt-0.5 text-sm" style={{ color: "var(--text-muted)" }}>
          {lista.total} {lista.total === 1 ? "pago" : "pagos"}
          {lista.soma.length > 0 && <> · {rotuloSoma}: {lista.soma.map((s) => <strong key={s.moeda} className="tabular-nums" style={{ color: "var(--text-primary)" }}>{dinero(s.valor, s.moeda)} </strong>)}</>}
        </p>
      </div>

      <FiltrosPagos filtros={filtros} contagem={lista.contagem} />

      {lista.pagos.length === 0 ? (
        <p className="rounded-xl py-10 text-center text-sm" style={{ color: "var(--text-muted)", border: "1px dashed var(--border)" }}>Ningún pago coincide con los filtros.</p>
      ) : (
        <TablaPagos pagos={lista.pagos} />
      )}

      <div className="flex flex-col items-center gap-2 pb-4">
        {lista.total > 0 && <p className="text-xs" style={{ color: "var(--text-muted)" }}>Mostrando {lista.pagos.length} de {lista.total}</p>}
        {lista.pagos.length < lista.total && (
          <Link href={enlacePagos(filtros, mostrar + POR_PAGINA_PAGOS)} scroll={false} className="btn-capa rounded-lg px-5 py-2 text-sm font-semibold" style={{ border: "1px solid var(--border)", color: "var(--text-secondary)", backgroundColor: "var(--bg-surface)" }}>
            Cargar más
          </Link>
        )}
      </div>
    </div>
  );
}
