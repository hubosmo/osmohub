import { Suspense, type CSSProperties } from "react";
import { getDashboardCursos } from "@/lib/db/cursos";
import { getContinuarEstudio, getPrimerTema } from "@/lib/db/continuar";
import { createClient } from "@/lib/supabase/server";
import { DashboardWelcome } from "@/components/student/DashboardWelcome";
import { NivelNaSaudacao } from "@/components/student/conquistas/NivelNaSaudacao";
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

  // Quem ainda não abriu nenhum tema é levado ao primeiro
  const primerTema = user?.id && !ultimoTopico ? await getPrimerTema().catch(() => null) : null;

  // Curso do último tema visto (/cursos/{curso}/...): a faixa de progresso abaixo do card de continuar é desse curso
  const cursoDoUltimo = ultimoTopico?.path.split("/")[2];

  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">

      {/* ── Bienvenida ─────────────────────────────────────── */}
      <div
        className="border-b"
        style={{
          borderColor: "color-mix(in srgb, var(--border) 70%, transparent)",
          ...VIDRO_FOSCO,
        }}
      >
        <div className="flex min-h-[64px] items-center justify-center px-3 py-2 sm:min-h-[108px] sm:px-4 sm:py-3 lg:px-8 max-w-5xl mx-auto w-full">
          <div className="entra">
            <DashboardWelcome
              nivel={user?.id && (
                <Suspense fallback={null}>
                  <NivelNaSaudacao userId={user.id} cursoSlug={cursoDoUltimo} />
                </Suspense>
              )}
            />
          </div>
        </div>
      </div>

      {/* ── Contenido principal ─────────────────────────────── */}
      {/* No celular: busca, continuar, calendário e progresso. No computador o calendário sobe, na largura toda */}
      <div className="px-4 lg:px-8 py-8 max-w-5xl mx-auto flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-x-6">

        {/* Buscador de temas */}
        <div className="entra order-1 lg:col-span-2" style={{ "--ordem": 1 } as CSSProperties}>
          <TopicSearch />
        </div>

        {/* Datas que se aproximam e o plano de hoje (só para quem tem) */}
        {user?.id && (
          <Suspense fallback={null}>
            <AvisoDoCalendario userId={user.id} className="order-3 lg:order-2 lg:col-span-2" />
          </Suspense>
        )}

        {/* Continuar última unidad, con el progreso del curso al lado (en pantalla grande) */}
        <div className={`entra order-2 flex min-w-0 flex-col [&>*]:flex-1 lg:order-3 ${user?.id && cursoDoUltimo ? "" : "lg:col-span-2"}`} style={{ "--ordem": 2 } as CSSProperties}>
          <SecaoDoPainel titulo={primerTema ? "Empieza por aquí" : "Continúa donde lo dejaste"}>
            <ContinuarUnidad serverData={ultimoTopico ?? primerTema} />
          </SecaoDoPainel>
        </div>
        {user?.id && cursoDoUltimo && (
          <div className="entra order-4 flex min-w-0 flex-col [&>*]:flex-1" style={{ "--ordem": 2 } as CSSProperties}>
            <SecaoDoPainel titulo="Tu progreso">
              <Suspense fallback={<ProgresoSkeleton />}>
                <ProgresoDoPainel userId={user.id} cursoSlug={cursoDoUltimo} />
              </Suspense>
            </SecaoDoPainel>
          </div>
        )}

      </div>

      {/* Cursos disponibles — full-width para as capas respira */}
      <div className="border-t" style={{ borderColor: "var(--border)" }}>
        <DashboardCursos cursos={cursos} />
      </div>

    </div>
  );
}
