import { getDashboardCursos, getUltimoTopico } from "@/lib/db/cursos";
import { createClient } from "@/lib/supabase/server";
import { DashboardWelcome } from "@/components/student/DashboardWelcome";
import { DashboardCursos } from "@/components/student/DashboardCursos";
import { TopicSearch } from "@/components/student/TopicSearch";
import { ContinuarUnidad } from "@/components/student/ContinuarUnidad";

export const metadata = { title: "Mi panel" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [cursos, ultimoTopico] = await Promise.all([
    getDashboardCursos().catch(() => []),
    user?.id ? getUltimoTopico(user.id).catch(() => null) : null,
  ]);

  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">

      {/* ── Bienvenida ─────────────────────────────────────── */}
      <div
        className="border-b"
        style={{
          height: 108,
          backgroundColor: "color-mix(in srgb, var(--bg-elevated) 55%, transparent)",
          borderColor: "color-mix(in srgb, var(--border) 70%, transparent)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center justify-center h-full px-4 lg:px-8 max-w-5xl mx-auto w-full">
          <DashboardWelcome />
        </div>
      </div>

      {/* ── Contenido principal ─────────────────────────────── */}
      <div className="px-4 lg:px-8 py-8 max-w-5xl mx-auto space-y-10">

        {/* Buscador de temas */}
        <TopicSearch />

        {/* Continuar última unidad */}
        <section>
          <h2 className="text-base font-semibold mb-3" style={{ color: "var(--accent)" }}>
            Continuar tu última unidad de estudio...
          </h2>
          <ContinuarUnidad serverData={ultimoTopico} />
        </section>

      </div>

      {/* Cursos disponibles — full-width para as capas respira */}
      <div className="border-t" style={{ borderColor: "var(--border)" }}>
        <DashboardCursos cursos={cursos} />
      </div>

    </div>
  );
}
