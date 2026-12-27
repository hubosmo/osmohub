import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarritoDelAlumno } from "@/components/student/planes/CarritoDelAlumno";
import { MiSuscripcion } from "@/components/student/planes/MiSuscripcion";
import { materiasDoPlano } from "@/components/marketing/montar-materias";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { getSessionUser } from "@/lib/auth/session";
import { getConteudoPublico } from "@/lib/db/portada";
import { accesosDoCorreo } from "@/lib/db/prueba";
import { getCotacaoDoReal } from "@/lib/cotacao";
import { MARCA } from "@/lib/brand";
import { mercadoPagoLigado } from "@/lib/pagos/mercadopago";
import { planDelEnlace } from "@/lib/planes";

export const metadata: Metadata = { title: "Planes" };

const DIA_MS = 24 * 60 * 60 * 1000;

interface PageProps {
  searchParams: Promise<{ materias?: string; plazo?: string; moneda?: string }>;
}

// A assinatura do aluno e o carrinho para comprar (ADR 0051). Vindo da página inicial, o carrinho abre com o plano
// que o aluno montou lá
export default async function PlanesPage({ searchParams }: PageProps) {
  const precos = MARCA.portada.precos;
  if (!MARCA.recursos.controleDeAcesso || !precos) notFound();

  const user = await getSessionUser();
  const [cursos, accesos, estado, cotacao] = await Promise.all([
    getConteudoPublico(),
    user?.email ? accesosDoCorreo(user.email).catch(() => []) : [],
    estadoDeAcesso(),
    getCotacaoDoReal(),
  ]);
  const materias = materiasDoPlano(cursos, MARCA.portada.disciplinas?.nomes ?? []);
  const doEnlace = planDelEnlace(await searchParams);
  const inicial = doEnlace && {
    materias: doEnlace.slugs.flatMap((slug) => materias.find((m) => m.slug === slug)?.nome ?? []),
    periodo: doEnlace.plazo,
    moeda: doEnlace.moneda,
  };
  const agora = new Date();
  const meus = accesos.map((a) => {
    const curso = cursos.find((c) => c.slug === a.curso);
    return { curso: a.curso, nome: curso?.nome ?? a.curso, capa: curso?.capa_url ?? null, venceEm: a.venceEm, dias: Math.max(Math.ceil((a.venceEm.getTime() - agora.getTime()) / DIA_MS), 0) };
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 py-4">
      <section aria-labelledby="suscripcion">
        <h1 id="suscripcion" className="entra mb-3 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Tu suscripción</h1>
        <MiSuscripcion
          accesos={meus}
          prueba={estado.modo === "prueba" ? { restante: estado.restante } : null}
          pruebaTerminada={estado.modo === "bloqueado" && estado.motivo === "prueba"}
        />
      </section>

      <section aria-label={precos.titulo}>
        <CarritoDelAlumno precos={precos} materias={materias} inicial={inicial} cotacao={cotacao} correo={user?.email ?? ""} comoCapa={MARCA.recursos.tituloCapa} mercadoPago={mercadoPagoLigado()} />
      </section>
    </div>
  );
}
