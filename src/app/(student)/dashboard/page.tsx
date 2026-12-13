import type { CSSProperties } from "react";
import { getDashboardCursos } from "@/lib/db/cursos";
import { getContinuarEstudio } from "@/lib/db/continuar";
import { createClient } from "@/lib/supabase/server";
import { DashboardWelcome } from "@/components/student/DashboardWelcome";
import { DashboardCursos } from "@/components/student/DashboardCursos";
import { TopicSearch } from "@/components/student/TopicSearch";
import { ContinuarUnidad } from "@/components/student/ContinuarUnidad";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

export const metadata = { title: "Mi panel" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [cursos, ultimoTopico] = await Promise.all([
    getDashboardCursos().catch(() => []),
    user?.id ? getContinuarEstudio(user.id).catch(() => null) : null,
  ]);

  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">

      {/* ── Bienvenida ─────────────────────────────────────── */}
      <div
        className="border-b"
        style={{
          height: 108,
          borderColor: "color-mix(in srgb, var(--border) 70%, transparent)",
          ...VIDRO_FOSCO,
        }}
      >
        <div className="flex items-center justify-center h-full px-4 lg:px-8 max-w-5xl mx-auto w-full">
          <div className="entra">
            <DashboardWelcome />
          </div>
        </div>
      </div>

      {/* ── Contenido principal ─────────────────────────────── */}
      <div className="px-4 lg:px-8 py-8 max-w-5xl mx-auto space-y-10">

        {/* Buscador de temas */}
        <div className="entra" style={{ "--ordem": 1 } as CSSProperties}>
          <TopicSearch />
        </div>

        {/* Continuar última unidad */}
        <section className="entra" style={{ "--ordem": 2 } as CSSProperties}>
          <h2 className="text-base font-semibold mb-3" style={{ color: "var(--text-primary)" }}>
            Continúa donde lo dejaste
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
