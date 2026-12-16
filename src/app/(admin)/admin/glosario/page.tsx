import { listarGlossarioAdmin } from "@/lib/db/glossario";
import { GlosarioAdmin } from "@/components/admin/GlosarioAdmin";

export default async function GlosarioAdminPage() {
  const termos = await listarGlossarioAdmin();

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Glosario</h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
          Definiciones que los artículos comparten. Lo que cambies aquí vale para todos los artículos que usan el término.
        </p>
      </div>
      <GlosarioAdmin termos={termos} />
    </div>
  );
}
