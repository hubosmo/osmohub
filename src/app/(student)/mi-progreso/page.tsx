import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { getMeuProgresso } from "@/lib/db/meu-progresso";
import { getUltimoTopico } from "@/lib/db/topicos";
import { MiProgresoVista } from "@/components/student/MiProgresoVista";
import { NivelDoAluno } from "@/components/student/conquistas/NivelDoAluno";
import { GaleriaDeConquistas } from "@/components/student/conquistas/GaleriaDeConquistas";
import { getGaleriaDeConquistas } from "@/lib/db/conquistas";
import { nivelGravado } from "@/lib/conquistas";
import { nivelDoAluno } from "@/lib/niveis-aluno";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";
import { cascata } from "@/lib/motion";
import Link from "next/link";

export const metadata: Metadata = { title: "Mi progreso" };

interface PageProps {
  searchParams: Promise<{ curso?: string }>;
}

export default async function MiProgresoPage({ searchParams }: PageProps) {
  const { curso: cursoPedido } = await searchParams;
  const user = await getSessionUser();
  const [cursos, ultimo] = user
    ? await Promise.all([getMeuProgresso(user.id).catch(() => []), getUltimoTopico(user.id).catch(() => null)])
    : [[], null];

  // Curso da URL; senão o do último tema visto; senão o primeiro
  const slugDoUltimo = ultimo?.path.split("/")[2];
  const actual = cursos.find((c) => c.slug === cursoPedido) ?? cursos.find((c) => c.slug === slugDoUltimo) ?? cursos.find((c) => c.total > 0) ?? cursos[0];

  // UP que já nasce aberta: a do último tema visto (se for deste curso), senão a primeira em curso, senão a primeira
  const partesUltimo = ultimo?.path.split("/");
  const doUltimo = actual && partesUltimo?.[2] === actual.slug ? actual.ups.find((u) => u.slug === partesUltimo[3])?.slug : undefined;
  const upInicial = doUltimo ?? actual?.ups.find((u) => u.completos > 0 && u.completos < u.total)?.slug ?? actual?.ups[0]?.slug;

  // Se a leitura das conquistas falhar, o progresso aparece sem a galeria
  const conquistas = user && actual ? await getGaleriaDeConquistas(user.id, cursos).catch(() => null) : null;
  const nivel = actual && actual.total > 0 ? nivelDoAluno(actual.completos, actual.total, nivelGravado(conquistas?.chaves ?? [], actual.slug)) : null;

  return (
    <div className="mx-auto max-w-5xl py-4">
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Mi progreso</h1>
      <p className="entra mb-6 text-sm" style={{ color: "var(--text-muted)", ...cascata(1) }}>Mira cómo vas y qué te conviene repasar.</p>
      {actual ? (
        <MiProgresoVista nivel={nivel && actual && <NivelDoAluno nivel={nivel} curso={actual.nome} />} logros={conquistas && <GaleriaDeConquistas galeria={conquistas.galeria} />} cursos={cursos} actual={actual} upInicial={upInicial} upDelUltimo={doUltimo} continuar={ultimo && partesUltimo?.[2] === actual.slug ? { path: ultimo.path, titulo: ultimo.titulo } : undefined} />
      ) : (
        <EstadoVazio
          selo={["muy", "pronto"]}
          texto="Todavía no hay temas para medir tu progreso."
          acao={<Link href="/cursos" className={CLASSE_ACAO_VAZIO}>Explorar</Link>}
        />
      )}
    </div>
  );
}
