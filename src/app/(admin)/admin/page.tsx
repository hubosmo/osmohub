import Link from "next/link";
import { BookOpen, ChevronRight, Layers, FolderOpen, FileText, Users } from "lucide-react";
import { getStatsAdmin } from "@/lib/db/admin";
import { MARCA, nomeDoNivel, novoNivel } from "@/lib/brand";
import { DashboardNegocio } from "@/components/admin/DashboardNegocio";

export const metadata = { title: "Dashboard Admin" };

export default async function AdminPage() {
  const stats = await getStatsAdmin().catch(() => ({
    cursos: 0, disciplinas: 0, areas: 0, topicos: 0, usuarios: 0,
  }));

  const cards = [
    { label: nomeDoNivel("curso", { plural: true }), value: stats.cursos, icon: BookOpen, href: "/admin/content", color: "#00A6FF" },
    { label: nomeDoNivel("disciplina", { plural: true }), value: stats.disciplinas, icon: Layers, href: "/admin/content", color: "#6C63FF" },
    { label: nomeDoNivel("area", { plural: true }), value: stats.areas, icon: FolderOpen, href: "/admin/content", color: "#22C55E" },
    { label: nomeDoNivel("topico", { plural: true }), value: stats.topicos, icon: FileText, href: "/admin/content", color: "#F59E0B" },
    // Sem link até a página de usuários existir
    { label: "Usuarios", value: stats.usuarios, icon: Users, href: null, color: "#EC4899" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl font-bold md:text-2xl" style={{ color: "var(--text-primary)" }}>
          Panel de administración
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          {MARCA.recursos.controleDeAcesso ? `Cómo va ${MARCA.nome} hoy` : `Gestiona el contenido de la plataforma ${MARCA.nome}`}
        </p>
      </div>

      {/* Na marca que vende: o negócio, e o conteúdo numa linha. Na outra, só o conteúdo, como sempre foi */}
      {MARCA.recursos.controleDeAcesso ? (
        <div className="flex flex-col gap-4 md:gap-5">
          <DashboardNegocio />
          <Link
            href="/admin/content"
            className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm transition-shadow hover:shadow-md"
            style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
          >
            <span className="shrink-0 font-semibold" style={{ color: "var(--text-primary)" }}>Contenido</span>
            <span className="min-w-0 flex-1 truncate">{cards.filter((c) => c.href).map((c) => `${c.value} ${c.label}`).join(" · ")}</span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      ) : (
      <>
      <h2 className="mb-3 text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>Contenido</h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-3 lg:grid-cols-5 mb-8">
        {cards.map(({ label, value, icon: Icon, href, color }) => {
          const conteudo = (
            <>
              <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: color + "22" }}>
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <div>
                <p className="text-xl font-bold md:text-2xl" style={{ color: "var(--text-primary)" }}>{value}</p>
                <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{label}</p>
              </div>
            </>
          );
          const estilo = { backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" };
          return href ? (
            <Link key={label} href={href} className="flex flex-col gap-2 rounded-xl p-3 transition-shadow hover:shadow-md md:gap-3 md:p-5" style={estilo}>
              {conteudo}
            </Link>
          ) : (
            <div key={label} className="flex flex-col gap-2 rounded-xl p-3 md:gap-3 md:p-5" style={estilo}>
              {conteudo}
            </div>
          );
        })}
      </div>

      <div
        className="rounded-xl p-6"
        style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}
      >
        <h2 className="font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
          Acciones rápidas
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/content"
            className="px-4 py-2 rounded-lg text-sm font-medium text-white"
            style={{ backgroundColor: "var(--accent)" }}
          >
            + {novoNivel("curso")}
          </Link>
          <Link
            href="/cursos"
            target="_blank"
            className="px-4 py-2 rounded-lg text-sm font-medium"
            style={{
              backgroundColor: "var(--bg-elevated)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border)",
            }}
          >
            Ver plataforma →
          </Link>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
