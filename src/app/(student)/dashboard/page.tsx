import { Suspense, type CSSProperties } from "react";
import { getDashboardCursos } from "@/lib/db/cursos";
import { getContinuarEstudio } from "@/lib/db/continuar";
import { createClient } from "@/lib/supabase/server";
import { DashboardWelcome } from "@/components/student/DashboardWelcome";
import { DashboardCursos } from "@/components/student/DashboardCursos";
import { AvisoDoCalendario } from "@/components/student/calendario/AvisoDoCalendario";
import { TopicSearch } from "@/components/student/TopicSearch";
import { ContinuarUnidad } from "@/components/student/ContinuarUnidad";
import { ProgresoDoPainel } from "@/components/student/ProgresoDoPainel";
import { ProgresoSkeleton } from "@/components/student/ProgresoResumen";
import { SecaoDoPainel } from "@/components/student/SecaoDoPainel";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

export const metadata = { title: "Mi panel" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [cursos, ultimoTopico] = await Promise.all([
    getDashboardCursos().catch(() => []),
    user?.id ? getContinuarEstudio(user.id).catch(() => null) : null,
  ]);

  // Curso do último tema visto (/cursos/{curso}/...): a faixa de progresso abaixo do card de continuar é desse curso
  const cursoDoUltimo = ultimoTopico?.path.split("/")[2];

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

        {/* Datas que se aproximam e o plano de hoje (só para quem tem) */}
        {user?.id && (
          <Suspense fallback={null}>
            <AvisoDoCalendario userId={user.id} />
          </Suspense>
        )}

        {/* Continuar última unidad, con el progreso del curso al lado (en pantalla grande) */}
        <div
          className={`entra grid gap-6 ${user?.id && cursoDoUltimo ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : ""}`}
          style={{ "--ordem": 2 } as CSSProperties}
        >
          <SecaoDoPainel titulo="Continúa donde lo dejaste">
            <ContinuarUnidad serverData={ultimoTopico} />
          </SecaoDoPainel>
          {user?.id && cursoDoUltimo && (
            <SecaoDoPainel titulo="Tu progreso">
              <Suspense fallback={<ProgresoSkeleton />}>
                <ProgresoDoPainel userId={user.id} cursoSlug={cursoDoUltimo} />
              </Suspense>
            </SecaoDoPainel>
          )}
        </div>

      </div>

      {/* Cursos disponibles — full-width para as capas respira */}
      <div className="border-t" style={{ borderColor: "var(--border)" }}>
        <DashboardCursos cursos={cursos} />
      </div>

    </div>
  );
}
