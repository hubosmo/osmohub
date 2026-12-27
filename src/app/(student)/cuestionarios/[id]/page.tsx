import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { getCuestionario } from "@/lib/db/cuestionarios";
import { getResumoTentativas, type ResumoTentativas } from "@/lib/db/tentativas";
import { TopicQuizSection } from "@/components/student/TopicQuizSection";
import { CorDoCurso } from "@/components/student/CorDoCurso";
import { cascata } from "@/lib/motion";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { ContenidoBloqueado } from "@/components/student/prueba/ContenidoBloqueado";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CuestionarioPage({ params }: PageProps) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const cuestionario = await getCuestionario(id);
  if (!cuestionario) notFound();

  const acesso = await estadoDeAcesso(cuestionario.temas.slice(0, 1).map((t) => t.path.split("/")[2]));
  if (acesso.modo === "bloqueado") return <ContenidoBloqueado motivo={acesso.motivo} />;

  const user = await getSessionUser();
  const resumos: Record<string, ResumoTentativas> = user
    ? await getResumoTentativas(user.id, [id]).catch(() => ({}))
    : {};
  const [primeiro] = cuestionario.temas;

  return (
    <div className="mx-auto max-w-2xl py-4">
      <CorDoCurso cor={primeiro.cor} nome={primeiro.area} />
      <Link href="/cuestionarios" className="breadcrumb-link mb-4 inline-flex items-center gap-1 text-sm">
        <ChevronLeft className="h-4 w-4" /> Cuestionarios
      </Link>
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{cuestionario.titulo}</h1>
      <p className="mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
        {primeiro.up} · {primeiro.area} · {cuestionario._count.questoes} pregunta{cuestionario._count.questoes !== 1 ? "s" : ""}
      </p>

      <div className="entra" style={cascata(1)}>
        <TopicQuizSection quizzes={[cuestionario]} backUrl={`/cuestionarios/${id}`} resumos={resumos} materia={primeiro.area} />
      </div>

      <section className="entra mt-10" style={cascata(2)}>
        <h2 className="mb-3 text-sm font-bold" style={{ color: "var(--text-primary)" }}>Temas relacionados</h2>
        <ul className="flex flex-col gap-2">
          {cuestionario.temas.map((tema) => (
            <li key={tema.id}>
              <Link
                href={tema.path}
                data-som="cartao"
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-4 py-3 no-underline transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
                style={{ backgroundColor: "var(--bg-surface)" }}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{tema.titulo}</span>
                  <span className="block truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{tema.curso} › {tema.up} › {tema.area}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
