import { notFound } from "next/navigation";
import { getAreaPorSlug } from "@/lib/db/areas";
import { AreaTopicos } from "@/components/student/AreaTopicos";
import { getSessionUser } from "@/lib/auth/session";
import { getStatusDosTopicos } from "@/lib/db/progresso";
import type { StatusTopico } from "@/lib/progresso";

interface PageProps {
  params: Promise<{ curso: string; disciplina: string; area: string }>;
}

export default async function AreaPage({ params }: PageProps) {
  const { curso: cursoSlug, disciplina: disciplinaSlug, area: areaSlug } = await params;
  const area = await getAreaPorSlug(cursoSlug, disciplinaSlug, areaSlug).catch(() => null);
  if (!area) notFound();

  const { disciplina } = area;

  const user = await getSessionUser();
  const statusTopicos: Record<string, StatusTopico | null> = user
    ? await getStatusDosTopicos(user.id, area.topicos.map((t) => t.id)).catch(() => ({}))
    : {};

  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">
      <AreaTopicos
        cursoSlug={cursoSlug}
        disciplinaSlug={disciplinaSlug}
        areaSlug={areaSlug}
        cursoNome={disciplina.curso.nome}
        disciplinaNome={disciplina.nome}
        areaNome={area.nome}
        statusTopicos={statusTopicos}
        accentColor={area.cor_destaque ?? disciplina.cor_destaque ?? "var(--accent)"}
        areaDescricao={area.descricao ?? null}
        capaUrl={area.capa_url ?? null}
        capaUrlLight={area.capa_url_light ?? null}
        topicos={area.topicos.map((t) => ({
          id: t.id,
          slug: t.slug,
          titulo: t.titulo,
          descricao_curta: t.descricao_curta ?? null,
          duracao_estimada_min: t.duracao_estimada_min ?? null,
          video: t.video ? { id: t.video.id } : null,
          videos_extras: t.videos_extras,
          artigo: t.artigo ? { id: t.artigo.id } : null,
        }))}
      />
    </div>
  );
}
