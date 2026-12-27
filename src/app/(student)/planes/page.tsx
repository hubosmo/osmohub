import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SelectorDePlanes } from "@/components/student/planes/SelectorDePlanes";
import { getSessionUser } from "@/lib/auth/session";
import { getConteudoPublico } from "@/lib/db/portada";
import { estaPronta } from "@/components/marketing/montar-materias";
import { accesosDoCorreo } from "@/lib/db/prueba";
import { formatarVencimento } from "@/lib/accesos";
import { MARCA } from "@/lib/brand";

export const metadata: Metadata = { title: "Planes" };

// O aluno escolhe as matérias e o prazo; o pagamento é combinado pelo WhatsApp até o Mercado Pago entrar (ADR 0029)
export default async function PlanesPage() {
  const precos = MARCA.portada.precos;
  if (!MARCA.recursos.controleDeAcesso || !precos) notFound();

  const user = await getSessionUser();
  const [cursos, accesos] = await Promise.all([
    getConteudoPublico(),
    user?.email ? accesosDoCorreo(user.email).catch(() => []) : [],
  ]);
  // A mesma regra da página inicial: só se vende a matéria com alguma unidade pronta
  const materias = cursos.map((c) => ({ slug: c.slug, nome: c.nome, disponivel: c.disciplinas.some(estaPronta) }));
  const agora = new Date();
  const vigentes = accesos.filter((a) => a.venceEm > agora);

  return (
    <div className="mx-auto max-w-2xl py-4">
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Planes</h1>
      <p className="entra mb-5 text-sm" style={{ color: "var(--text-secondary)" }}>{precos.incluye}</p>

      {vigentes.length > 0 && (
        <ul className="mb-5 rounded-xl border border-[var(--success)] bg-[var(--bg-surface)] px-4 py-3 text-sm" style={{ color: "var(--text-primary)" }}>
          {vigentes.map((a) => (
            <li key={a.curso}>Ya tienes acceso a <strong>{cursos.find((c) => c.slug === a.curso)?.nome ?? a.curso}</strong> hasta el {formatarVencimento(a.venceEm)}.</li>
          ))}
        </ul>
      )}

      <SelectorDePlanes cursos={materias} precos={precos} correo={user?.email ?? ""} />
    </div>
  );
}
