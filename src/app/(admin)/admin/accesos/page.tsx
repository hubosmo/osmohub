import { notFound } from "next/navigation";
import { FormularioAcceso } from "@/components/admin/accesos/FormularioAcceso";
import { ListaDeAccesos } from "@/components/admin/accesos/ListaDeAccesos";
import { diaNaArgentina, formatarVencimento } from "@/lib/accesos";
import { MARCA } from "@/lib/brand";
import { listarAccesos, listarCursosParaAcesso } from "@/lib/db/accesos";

export const metadata = { title: "Accesos" };

export default async function AccesosPage() {
  if (!MARCA.recursos.controleDeAcesso) notFound();
  const [cursos, accesos] = await Promise.all([listarCursosParaAcesso(), listarAccesos()]);
  const hoy = diaNaArgentina(new Date());

  return (
    <div className="mx-auto max-w-4xl md:px-4 md:py-8 lg:px-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Accesos</h1>
        <p className="mt-0.5 text-sm" style={{ color: "var(--text-muted)" }}>
          Da acceso a un alumno por su correo. Si todavía no tiene cuenta, recibe una invitación.
        </p>
      </div>

      <FormularioAcceso cursos={cursos} hoy={hoy} />
      <ListaDeAccesos
        hoy={hoy}
        accesos={accesos.map(({ venceEm, ...a }) => ({ ...a, vence: formatarVencimento(venceEm), venceDia: diaNaArgentina(venceEm) }))}
      />
    </div>
  );
}
