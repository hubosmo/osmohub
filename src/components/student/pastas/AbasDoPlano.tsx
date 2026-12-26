import Link from "next/link";

const ABAS = [
  { id: "carpetas", nome: "Mis carpetas", href: "/plan-de-estudios" },
  { id: "calendario", nome: "Calendario", href: "/plan-de-estudios/calendario" },
] as const;

export function AbasDoPlano({ ativa }: { ativa: (typeof ABAS)[number]["id"] }) {
  return (
    <nav aria-label="Secciones de Mi plan" className="mb-5 flex gap-1 border-b" style={{ borderColor: "var(--border)" }}>
      {ABAS.map((a) => (
        <Link key={a.id} href={a.href} data-som="clique" aria-current={a.id === ativa ? "page" : undefined} className="-mb-px border-b-2 px-4 py-2 text-sm font-semibold no-underline transition-colors" style={{ borderColor: a.id === ativa ? "var(--accent)" : "transparent", color: a.id === ativa ? "var(--text-primary)" : "var(--text-muted)" }}>
          {a.nome}
        </Link>
      ))}
    </nav>
  );
}
